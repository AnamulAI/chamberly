-- 004: bilingual doctor profile content + a safe "reset demo queue" action for judges.
-- All content is FICTIONAL sample data. No real doctor, institute or patient.

alter table doctors add column if not exists profile jsonb not null default '{}'::jsonb;

update doctors set profile = $json$
{
  "brand": {
    "monogram": "NA",
    "tagline": { "bn": "কান, নাক ও গলার যত্নে, স্বচ্ছ সিরিয়ালে", "en": "Ear, nose and throat care, with a fair serial" }
  },
  "title": { "bn": "নাক, কান ও গলা রোগ বিশেষজ্ঞ (নমুনা প্রোফাইল)", "en": "ENT Specialist (sample profile)" },
  "about": {
    "bn": "ডা. নমুনা আহমেদ একজন কাল্পনিক নাক, কান ও গলা রোগ বিশেষজ্ঞ, যাঁকে দিয়ে Chamberly কীভাবে কাজ করে তা দেখানো হয়েছে। তিনি চট্টগ্রামের দুটি চেম্বারে রোগী দেখেন। তাঁর চেম্বারে সিরিয়াল চলে বুকিংয়ের ক্রমে, আর কোনো রোগীকে আগে ডাকলে তার কারণ সবাই দেখতে পায়।",
    "en": "Dr. Nomuna Ahmed is a fictional ENT specialist used to show how Chamberly works. She sees patients in two chambers in Chattogram. Her serial follows booking order, and if a patient is called earlier, everyone can see the reason."
  },
  "education": [
    { "degree": "MBBS", "institute": { "bn": "নমুনা মেডিকেল কলেজ", "en": "Sample Medical College" }, "year": 2012 },
    { "degree": "FCPS (ENT)", "institute": { "bn": "নমুনা পোস্টগ্র্যাজুয়েট ইনস্টিটিউট", "en": "Sample Postgraduate Institute" }, "year": 2018 }
  ],
  "services": [
    { "icon": "ear",         "bn": "কানের সমস্যা ও শ্রবণ পরীক্ষা", "en": "Ear problems and hearing checks" },
    { "icon": "wind",        "bn": "নাকের অ্যালার্জি ও সাইনাস",      "en": "Nasal allergy and sinus" },
    { "icon": "mic",         "bn": "গলা ব্যথা, টনসিল ও কণ্ঠস্বর",   "en": "Sore throat, tonsils and voice" },
    { "icon": "file-text",   "bn": "ফলো-আপ ও রিপোর্ট দেখা",        "en": "Follow-up and report review" }
  ],
  "languages": { "bn": "বাংলা, ইংরেজি", "en": "Bangla, English" },
  "faq": [
    { "q": { "bn": "সিরিয়াল কীভাবে নেব?", "en": "How do I book a serial?" },
      "a": { "bn": "চেম্বারের কার্ডে \"সিরিয়াল নিন\" চাপুন, নাম ও ফোন নম্বর দিন। সাথে সাথে টোকেন নম্বর পাবেন। চাইলে চেম্বারের ফোনেও সিরিয়াল নেওয়া যায়।",
             "en": "Press \"Book a serial\" on a chamber card and enter your name and phone. You get a token number at once. You can also book by calling the chamber." } },
    { "q": { "bn": "কখন চেম্বারে যাব?", "en": "When should I go to the chamber?" },
      "a": { "bn": "লাইভ সিরিয়াল পেজে দেখুন এখন কত নম্বর চলছে। আপনার পালা কাছে এলে SMS পাবেন (এই ডেমোতে SMS কাল্পনিক)।",
             "en": "Check the live queue to see which number is being served. You get an SMS when your turn is near (simulated in this demo)." } },
    { "q": { "bn": "কেউ কি আমার আগে ঢুকতে পারে?", "en": "Can someone be seen before me?" },
      "a": { "bn": "শুধু লিখিত কারণ থাকলে, যেমন জরুরি রোগী বা বয়স্ক রোগী। সেই কারণ লাইভ সিরিয়ালে সবাই দেখতে পায়, আর রেকর্ড মুছে ফেলা যায় না।",
             "en": "Only with a written reason, such as an emergency or an elderly patient. The reason is shown on the live queue and the record cannot be deleted." } },
    { "q": { "bn": "ফলো-আপ ফি কখন প্রযোজ্য?", "en": "When does the follow-up fee apply?" },
      "a": { "bn": "আগের ভিজিটের পর চেম্বারের কার্ডে লেখা দিনের মধ্যে এলে ফলো-আপ ফি প্রযোজ্য।",
             "en": "If you come back within the number of days shown on the chamber card after your last visit." } }
  ]
}
$json$::jsonb
where slug = 'demo-doctor';

-- Reset the demo queue to its starting state. Only a staff member of the demo chamber
-- can call it. The queue log stays append-only for everything else.
create or replace function reset_demo_queue() returns uuid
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
  if not is_chamber_member(v_ch1) then raise exception 'not_allowed'; end if;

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
  insert into queue_events (session_id, appointment_id, kind, actor) values
    (v_sess, v_a1.id, 'status', auth.uid()), (v_sess, v_a2.id, 'status', auth.uid());

  update appointments set queue_order = 4.5 where id = v_a6.id;
  insert into queue_events (session_id, appointment_id, kind, reason, actor)
  values (v_sess, v_a6.id, 'moved', 'Elderly patient, doctor asked to see earlier (demo)', auth.uid());

  return v_sess;
end $$;

revoke all on function reset_demo_queue() from public;
grant execute on function reset_demo_queue() to authenticated;
