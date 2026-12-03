-- Chamberly schema. Fictional demo data only.
create extension if not exists pgcrypto;

create table doctors (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users(id),
  slug text unique not null,
  name_bn text not null,
  name_en text not null,
  title text,
  bmdc_no text,
  bio text,
  degrees jsonb not null default '[]',
  expertise text[] not null default '{}',
  experience_years int,
  photo_url text,
  assistant_phone text,
  created_at timestamptz not null default now()
);

create table chambers (
  id uuid primary key default gen_random_uuid(),
  doctor_id uuid not null references doctors(id) on delete cascade,
  name text not null,
  address text not null,
  room text,
  phone text,
  new_fee int not null,
  followup_fee int not null,
  followup_days int not null default 30,
  report_fee int,
  daily_cap int not null default 40,
  avg_minutes int not null default 6
);

create table chamber_schedules (
  id uuid primary key default gen_random_uuid(),
  chamber_id uuid not null references chambers(id) on delete cascade,
  weekday int not null check (weekday between 0 and 6),
  start_time time not null,
  end_time time not null
);

create table chamber_staff (
  chamber_id uuid not null references chambers(id) on delete cascade,
  user_id uuid not null references auth.users(id),
  role text not null check (role in ('assistant')),
  primary key (chamber_id, user_id)
);

create table sessions (
  id uuid primary key default gen_random_uuid(),
  chamber_id uuid not null references chambers(id) on delete cascade,
  session_date date not null,
  start_time time not null,
  status text not null default 'open' check (status in ('scheduled','open','closed','cancelled')),
  note text,
  unique (chamber_id, session_date)
);

create table appointments (
  id uuid primary key default gen_random_uuid(),
  session_id uuid not null references sessions(id) on delete cascade,
  token int not null,
  queue_order numeric not null,
  patient_name text not null,
  patient_phone text not null,
  source text not null default 'online' check (source in ('online','phone','walk_in')),
  status text not null default 'waiting'
    check (status in ('waiting','in_room','done','absent','report_only')),
  approaching_sent boolean not null default false,
  created_at timestamptz not null default now(),
  unique (session_id, token)
);
create unique index one_in_room_per_session on appointments(session_id) where status = 'in_room';

create table queue_events (
  id bigserial primary key,
  session_id uuid not null references sessions(id) on delete cascade,
  appointment_id uuid references appointments(id) on delete cascade,
  kind text not null check (kind in ('booked','status','moved','delayed')),
  reason text,
  actor uuid,
  created_at timestamptz not null default now(),
  constraint moved_needs_reason check (kind <> 'moved' or length(trim(coalesce(reason,''))) > 0)
);

create function block_event_changes() returns trigger language plpgsql as $$
begin
  raise exception 'queue_events is append-only';
end $$;
create trigger queue_events_append_only
  before update or delete on queue_events
  for each row execute function block_event_changes();

create table sms_outbox (
  id bigserial primary key,
  appointment_id uuid references appointments(id) on delete cascade,
  session_id uuid references sessions(id) on delete cascade,
  kind text not null check (kind in ('booked','approaching','delayed')),
  body text not null,
  created_at timestamptz not null default now()
);

-- helpers
create function is_chamber_member(p_chamber uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from chambers c join doctors d on d.id = c.doctor_id
    where c.id = p_chamber and d.owner_id = auth.uid()
  ) or exists (
    select 1 from chamber_staff s where s.chamber_id = p_chamber and s.user_id = auth.uid()
  );
$$;

create function is_session_member(p_session uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select is_chamber_member((select chamber_id from sessions where id = p_session));
$$;

create function mask_name(n text) returns text language sql immutable as $$
  select string_agg(left(w, 1) || '***', ' ')
  from regexp_split_to_table(trim(n), '\s+') as w;
$$;

-- atomic booking: one token per patient, no duplicates under concurrency
create function book_appointment(p_session uuid, p_name text, p_phone text, p_source text default 'online')
returns appointments language plpgsql security definer set search_path = public as $$
declare
  s sessions; c chambers; cnt int; nxt int; a appointments; eta text;
begin
  select * into s from sessions where id = p_session for update;
  if not found or s.status <> 'open' then raise exception 'session_not_open'; end if;
  select * into c from chambers where id = s.chamber_id;
  select count(*), coalesce(max(token), 0) into cnt, nxt from appointments where session_id = p_session;
  if cnt >= c.daily_cap then raise exception 'session_full'; end if;
  nxt := nxt + 1;
  insert into appointments (session_id, token, queue_order, patient_name, patient_phone, source)
    values (p_session, nxt, nxt, trim(p_name), trim(p_phone), p_source)
    returning * into a;
  insert into queue_events (session_id, appointment_id, kind) values (p_session, a.id, 'booked');
  insert into sms_outbox (appointment_id, session_id, kind, body)
    values (a.id, p_session, 'booked',
      'Chamberly: your serial is #' || nxt || ' at ' || c.name || ' on ' || s.session_date || '.');
  return a;
end $$;
grant execute on function book_appointment to anon, authenticated;

-- public view: masked names, no phone numbers
create view public_queue as
  select session_id, token, queue_order, status, mask_name(patient_name) as masked_name
  from appointments;
grant select on public_queue to anon, authenticated;

-- RLS
alter table doctors enable row level security;
alter table chambers enable row level security;
alter table chamber_schedules enable row level security;
alter table chamber_staff enable row level security;
alter table sessions enable row level security;
alter table appointments enable row level security;
alter table queue_events enable row level security;
alter table sms_outbox enable row level security;

create policy doctors_read on doctors for select using (true);
create policy doctors_write on doctors for all using (owner_id = auth.uid()) with check (owner_id = auth.uid());

create policy chambers_read on chambers for select using (true);
create policy chambers_write on chambers for all
  using (exists (select 1 from doctors d where d.id = doctor_id and d.owner_id = auth.uid()))
  with check (exists (select 1 from doctors d where d.id = doctor_id and d.owner_id = auth.uid()));

create policy schedules_read on chamber_schedules for select using (true);
create policy schedules_write on chamber_schedules for all
  using (is_chamber_member(chamber_id)) with check (is_chamber_member(chamber_id));

create policy staff_read on chamber_staff for select using (is_chamber_member(chamber_id));

create policy sessions_read on sessions for select using (true);
create policy sessions_write on sessions for all
  using (is_chamber_member(chamber_id)) with check (is_chamber_member(chamber_id));

create policy appts_read on appointments for select using (is_session_member(session_id));
create policy appts_update on appointments for update
  using (is_session_member(session_id)) with check (is_session_member(session_id));

create policy events_read on queue_events for select using (is_session_member(session_id));
create policy events_insert on queue_events for insert with check (is_session_member(session_id));

create policy sms_read on sms_outbox for select using (is_session_member(session_id));
create policy sms_insert on sms_outbox for insert with check (is_session_member(session_id));
