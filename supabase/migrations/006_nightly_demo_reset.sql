-- 006: keep the public demo fresh for judges.
-- 1) The reset logic moves into reset_demo_core() (callable by nobody from the API),
--    uses the Bangladesh date, and reset_demo_queue() keeps the staff-only check.
-- 2) An open session is always shown as "today" in list_upcoming_slots.
-- 3) A nightly job (pg_cron) resets the demo at 00:00 Bangladesh time (18:00 UTC).

create or replace function reset_demo_core() returns uuid
language plpgsql security definer set search_path = public as $$
declare
  v_ch1 uuid;
  v_sess uuid;
  v_a1 appointments; v_a2 appointments; v_a6 appointments;
begin
  select c.id into v_ch1
    from chambers c join doctors d on d.id = c.doctor_id
   where d.slug = 'demo-doctor' and c.name = 'Demo Chamber One';
  if v_ch1 is null then raise exception 'demo_not_found'; end if;

  -- Clear testers' bookings in on-demand (scheduled) sessions of the demo doctor's chambers.
  delete from sms_outbox where session_id in (
    select s.id from sessions s join chambers c on c.id = s.chamber_id
    join doctors d on d.id = c.doctor_id
    where d.slug = 'demo-doctor' and s.status = 'scheduled');
  alter table queue_events disable trigger queue_events_append_only;
  delete from queue_events where session_id in (
    select s.id from sessions s join chambers c on c.id = s.chamber_id
    join doctors d on d.id = c.doctor_id
    where d.slug = 'demo-doctor' and s.status = 'scheduled');
  alter table queue_events enable trigger queue_events_append_only;
  delete from appointments where session_id in (
    select s.id from sessions s join chambers c on c.id = s.chamber_id
    join doctors d on d.id = c.doctor_id
    where d.slug = 'demo-doctor' and s.status = 'scheduled');
  delete from sessions s using chambers c, doctors d
   where c.id = s.chamber_id and d.id = c.doctor_id
     and d.slug = 'demo-doctor' and s.status = 'scheduled';

  select id into v_sess from sessions
   where chamber_id = v_ch1 and status in ('open', 'closed')
   order by session_date desc limit 1;

  if v_sess is null then
    insert into sessions (chamber_id, session_date, start_time, status)
    values (v_ch1, dhaka_today(), '17:00', 'open') returning id into v_sess;
  else
    delete from sms_outbox where session_id = v_sess;
    alter table queue_events disable trigger queue_events_append_only;
    delete from queue_events where session_id = v_sess;
    alter table queue_events enable trigger queue_events_append_only;
    delete from appointments where session_id = v_sess;
    -- free today's date for this chamber if an on-demand session already took it
    delete from sessions where chamber_id = v_ch1 and session_date = dhaka_today() and id <> v_sess
      and not exists (select 1 from appointments a where a.session_id = sessions.id);
    update sessions set session_date = dhaka_today(), status = 'open', note = null where id = v_sess;
  end if;

  v_a1 := book_appointment(v_sess, 'Rahim Uddin',    '01700000101', 'online');
  v_a2 := book_appointment(v_sess, 'Karima Begum',   '01700000102', 'phone');
  perform book_appointment(v_sess, 'Salma Akter',    '01700000103', 'online');
  perform book_appointment(v_sess, 'Jamal Hossain',  '01700000104', 'walk_in');
  perform book_appointment(v_sess, 'Nasrin Sultana', '01700000105', 'online');
  v_a6 := book_appointment(v_sess, 'Farid Ahmed',    '01700000106', 'online');

  update appointments set status = 'done'    where id = v_a1.id;
  update appointments set status = 'in_room' where id = v_a2.id;
  insert into queue_events (session_id, appointment_id, kind) values
    (v_sess, v_a1.id, 'status'), (v_sess, v_a2.id, 'status');

  update appointments set queue_order = 4.5 where id = v_a6.id;
  insert into queue_events (session_id, appointment_id, kind, reason)
  values (v_sess, v_a6.id, 'moved', 'Elderly patient, doctor asked to see earlier (demo)');

  return v_sess;
end $$;

revoke all on function reset_demo_core() from public;
revoke all on function reset_demo_core() from anon, authenticated;

create or replace function reset_demo_queue() returns uuid
language plpgsql security definer set search_path = public as $$
declare v_ch1 uuid;
begin
  select c.id into v_ch1
    from chambers c join doctors d on d.id = c.doctor_id
   where d.slug = 'demo-doctor' and c.name = 'Demo Chamber One';
  if v_ch1 is null then raise exception 'demo_not_found'; end if;
  if not is_chamber_member(v_ch1) then raise exception 'not_allowed'; end if;
  return reset_demo_core();
end $$;

revoke all on function reset_demo_queue() from public;
grant execute on function reset_demo_queue() to authenticated;

-- An open session is running now, so list it as today.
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
    select dhaka_today() as d, c.id as chamber_id, c.name, s.start_time, null::time as end_time,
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

grant execute on function list_upcoming_slots(uuid, int) to anon, authenticated;

-- Nightly reset at 00:00 Bangladesh time (18:00 UTC).
-- If this part fails, enable "Cron" in Supabase (Integrations) and run only the lines below again.
create extension if not exists pg_cron;
select cron.unschedule(jobid) from cron.job where jobname = 'chamberly-demo-reset';
select cron.schedule('chamberly-demo-reset', '0 18 * * *', $cron$select public.reset_demo_core()$cron$);
