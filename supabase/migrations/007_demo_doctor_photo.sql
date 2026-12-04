-- 007: the fictional demo doctor becomes "Dr. Nomun Ahmed (Demo)" with an
-- AI-generated sample photo (not a real person), and matching profile text.
update doctors
   set name_bn = 'ডা. নমুন আহমেদ',
       name_en = 'Dr. Nomun Ahmed (Demo)',
       photo_url = '/images/doctor-demo.webp',
       profile = jsonb_set(
         jsonb_set(
           profile, '{about,en}',
           to_jsonb('Dr. Nomun Ahmed is a fictional ENT specialist used to show how Chamberly works. He sees patients in two chambers in Chattogram. His serial follows booking order, and if a patient is called earlier, everyone can see the reason.'::text)),
         '{about,bn}',
         to_jsonb(replace(profile->'about'->>'bn', 'ডা. নমুনা আহমেদ', 'ডা. নমুন আহমেদ')))
 where slug = 'demo-doctor';
