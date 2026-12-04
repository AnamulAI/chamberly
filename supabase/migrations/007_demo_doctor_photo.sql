-- 007: AI-generated sample photo for the fictional demo doctor, and matching
-- English pronouns in the profile text. (The photo is not of a real person.)
update doctors
   set photo_url = '/images/doctor-demo.webp',
       profile = jsonb_set(
         profile, '{about,en}',
         to_jsonb('Dr. Nomuna Ahmed is a fictional ENT specialist used to show how Chamberly works. He sees patients in two chambers in Chattogram. His serial follows booking order, and if a patient is called earlier, everyone can see the reason.'::text))
 where slug = 'demo-doctor';
