-- Chamberly demo seed. ALL DATA IS FICTIONAL. No real doctor, hospital or patient.
--
-- Before running: in Supabase -> Authentication -> Users, create two users
--   demo.doctor@chamberly.example      (any password you choose)
--   demo.assistant@chamberly.example   (any password you choose)
-- Then run this file in the SQL Editor. It is safe to run once; a second run does nothing.

do $$
declare
  v_doc_user uuid;
  v_asst_user uuid;
  v_doctor uuid;
  v_ch1 uuid;
  v_ch2 uuid;
  v_sess uuid;
  v_a1 appointments;
  v_a2 appointments;
  v_a3 appointments;
  v_a4 appointments;
  v_a5 appointments;
  v_a6 appointments;
begin
  if exists (select 1 from doctors where slug = 'demo-doctor') then
    raise notice 'Demo data already present, skipping.';
    return;
  end if;

  select id into v_doc_user from auth.users where email = 'demo.doctor@chamberly.example';
  select id into v_asst_user from auth.users where email = 'demo.assistant@chamberly.example';
  if v_doc_user is null or v_asst_user is null then
    raise exception 'Create the two demo users in Authentication first (see top of this file).';
  end if;

  insert into doctors (owner_id, slug, name_bn, name_en, title, bmdc_no, bio, degrees, expertise, experience_years, assistant_phone)
  values (v_doc_user, 'demo-doctor', 'ডা. নমুনা আহমেদ', 'Dr. Nomuna Ahmed (Demo)',
          'ENT Specialist (fictional demo profile)', 'DEMO-00000',
          'This is a fictional profile used to demonstrate Chamberly. It is not a real doctor.',
          '["MBBS (demo)", "FCPS ENT (demo)"]'::jsonb,
          array['Ear', 'Nose', 'Throat'], 10, '01700000000')
  returning id into v_doctor;

  insert into chambers (doctor_id, name, address, room, phone, new_fee, followup_fee, followup_days, report_fee, daily_cap, avg_minutes)
  values (v_doctor, 'Demo Chamber One', 'Road 1, Demo Area, Chattogram', 'Room 101', '01700000001', 800, 400, 30, 300, 30, 6)
  returning id into v_ch1;

  insert into chambers (doctor_id, name, address, room, phone, new_fee, followup_fee, followup_days, report_fee, daily_cap, avg_minutes)
  values (v_doctor, 'Demo Chamber Two', 'Road 2, Sample Town, Chattogram', 'Room 202', '01700000002', 700, 350, 30, 250, 25, 6)
  returning id into v_ch2;

  insert into chamber_schedules (chamber_id, weekday, start_time, end_time) values
    (v_ch1, 0, '17:00', '21:00'), (v_ch1, 2, '17:00', '21:00'), (v_ch1, 4, '17:00', '21:00'),
    (v_ch2, 1, '16:00', '20:00'), (v_ch2, 3, '16:00', '20:00');

  insert into chamber_staff (chamber_id, user_id, role) values
    (v_ch1, v_asst_user, 'assistant'), (v_ch2, v_asst_user, 'assistant');

  -- today's session for chamber one, open, with a small fictional queue
  insert into sessions (chamber_id, session_date, start_time, status)
  values (v_ch1, current_date, '17:00', 'open') returning id into v_sess;
  insert into sessions (chamber_id, session_date, start_time, status)
  values (v_ch2, current_date + 1, '16:00', 'scheduled');

  v_a1 := book_appointment(v_sess, 'Rahim Uddin',   '01700000101', 'online');
  v_a2 := book_appointment(v_sess, 'Karima Begum',  '01700000102', 'phone');
  v_a3 := book_appointment(v_sess, 'Salma Akter',   '01700000103', 'online');
  v_a4 := book_appointment(v_sess, 'Jamal Hossain', '01700000104', 'walk_in');
  v_a5 := book_appointment(v_sess, 'Nasrin Sultana','01700000105', 'online');
  v_a6 := book_appointment(v_sess, 'Farid Ahmed',   '01700000106', 'online');

  update appointments set status = 'done'    where id = v_a1.id;
  update appointments set status = 'in_room' where id = v_a2.id;
  insert into queue_events (session_id, appointment_id, kind) values
    (v_sess, v_a1.id, 'status'), (v_sess, v_a2.id, 'status');

  -- one logged, reasoned move: an elderly patient is called ahead of #5
  update appointments set queue_order = 4.5 where id = v_a6.id;
  insert into queue_events (session_id, appointment_id, kind, reason)
  values (v_sess, v_a6.id, 'moved', 'Elderly patient, doctor asked to see earlier (demo)');
end $$;
