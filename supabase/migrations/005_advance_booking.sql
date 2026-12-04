-- 005: advance booking across chambers ("not this chamber today? book the next one").
-- Patients can see the next 7 days of chamber slots of a doctor and book any of them.
-- A session row is created on demand for a scheduled day (status 'scheduled');
-- the assistant opens it on the day.

-- Dhaka "today" (the database clock runs in UTC).
create or replace function dhaka_today() returns date
language sql stable as $$ select (now() at time zone 'Asia/Dhaka')::date $$;

-- Allow booking into 'scheduled' sessions as well as 'open' ones.
create or replace function book_appointment(p_session uuid, p_name text, p_phone text, p_source text default 'online')
returns appointments language plpgsql security definer set search_path = public as $$
declare
  s sessions; c chambers; cnt int; nxt int; a appointments;
begin
  select * into s from sessions where id = p_session for update;
  if not found or s.status not in ('open', 'scheduled') then raise exception 'session_not_open'; end if;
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

-- Get (or create) the session of a chamber on a scheduled day within the next 14 days.
create or replace function ensure_session(p_chamber uuid, p_date date) returns uuid
language plpgsql security definer set search_path = public as $$
declare
  v_today date := dhaka_today();
  v_start time;
  v_id uuid;
begin
  if p_date < v_today or p_date > v_today + 13 then raise exception 'date_out_of_range'; end if;
  select id into v_id from sessions where chamber_id = p_chamber and session_date = p_date;
  if v_id is not null then return v_id; end if;
  select start_time into v_start from chamber_schedules
   where chamber_id = p_chamber and weekday = extract(dow from p_date)::int
   order by start_time limit 1;
  if v_start is null then raise exception 'no_schedule_that_day'; end if;
  insert into sessions (chamber_id, session_date, start_time, status)
  values (p_chamber, p_date, v_start, 'scheduled')
  on conflict (chamber_id, session_date) do nothing
  returning id into v_id;
  if v_id is null then
    select id into v_id from sessions where chamber_id = p_chamber and session_date = p_date;
  end if;
  return v_id;
end $$;

-- Upcoming bookable slots of one doctor for the next p_days days (max 14), all chambers.
-- Includes today's open session even if today is not a regular chamber day (demo).
-- Returns counts only, never patient data.
create or replace function list_upcoming_slots(p_doctor uuid, p_days int default 7)
returns table (
  slot_date date, chamber_id uuid, chamber_name text,
  start_time time, end_time time,
  session_id uuid, session_status text,
  booked int, capacity int
)
language sql stable security definer set search_path = public as $$
  with days as (
    select (dhaka_today() + g)::date as d
    from generate_series(0, greatest(least(coalesce(p_days, 7), 14), 1) - 1) g
  ),
  scheduled as (
    select dy.d, c.id as chamber_id, c.name, cs.start_time, cs.end_time, s.id as session_id, s.status, c.daily_cap
    from days dy
    join chambers c on c.doctor_id = p_doctor
    join chamber_schedules cs on cs.chamber_id = c.id and cs.weekday = extract(dow from dy.d)::int
    left join sessions s on s.chamber_id = c.id and s.session_date = dy.d
  ),
  open_extra as (
    select s.session_date as d, c.id as chamber_id, c.name, s.start_time, null::time as end_time,
           s.id as session_id, s.status, c.daily_cap
    from sessions s join chambers c on c.id = s.chamber_id
    where c.doctor_id = p_doctor and s.status = 'open'
      and not exists (select 1 from scheduled x where x.session_id = s.id)
  ),
  all_slots as (
    select * from scheduled where coalesce(status, 'scheduled') in ('open', 'scheduled')
    union all
    select * from open_extra
  )
  select a.d, a.chamber_id, a.name, a.start_time, a.end_time, a.session_id,
         coalesce(a.status, 'scheduled'),
         coalesce((select count(*) from appointments ap where ap.session_id = a.session_id), 0)::int,
         a.daily_cap
  from all_slots a
  order by a.d, a.start_time;
$$;

grant execute on function dhaka_today() to anon, authenticated;
grant execute on function ensure_session(uuid, date) to anon, authenticated;
grant execute on function list_upcoming_slots(uuid, int) to anon, authenticated;
