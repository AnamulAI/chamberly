-- Chamberly: reset the fictional demo queue to its starting state.
-- Run in the Supabase SQL Editor whenever judges or testers have changed the demo data.
-- Safe to run many times. Only touches the open/closed session of "Demo Chamber One".
-- (The queue log is append-only for the app; this admin script pauses that protection
--  only for the demo session, then turns it back on.)

do $$
declare
  v_ch1 uuid;
  v_sess uuid;
  v_a1 appointments; v_a2 appointments; v_a6 appointments;
begin
  select id into v_ch1 from chambers where name = 'Demo Chamber One';
  if v_ch1 is null then
    raise exception 'Demo data not found. Run supabase/seed.sql first.';
  end if;

  select id into v_sess from sessions
   where chamber_id = v_ch1 and status in ('open', 'closed')
   order by session_date desc limit 1;

  if v_sess is null then
    insert into sessions (chamber_id, session_date, start_time, status)
    values (v_ch1, current_date, '17:00', 'open') returning id into v_sess;
  else
    delete from sms_outbox where session_id = v_sess;
    alter table queue_events disable trigger queue_events_append_only;
    delete from queue_events where session_id = v_sess;
    alter table queue_events enable trigger queue_events_append_only;
    delete from appointments where session_id = v_sess;
    update sessions set session_date = current_date, status = 'open', note = null where id = v_sess;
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

  raise notice 'Demo queue reset. Session id: %', v_sess;
end $$;
