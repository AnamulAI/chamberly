---
inclusion: always
---

# Product: Chamberly

## One line
Chamberly gives a Bangladeshi specialist doctor their own website and a fair, visible patient queue across all their chambers, so a patient knows the fee, the chamber and their real turn before leaving home.

## The problem
- Specialist doctors in Bangladesh see patients in 3 to 5 chambers in different towns, on fixed days and hours.
- Patients (many from villages, many with only a basic feature phone) do not know which chamber the doctor is in today, the fee, the follow-up fee, or how many patients the doctor sees per day.
- Serials are taken by phone through an assistant and written on paper. Patients wait for hours, the given time is rarely kept, and the order of the queue is not visible to anyone.

## Users
1. Patient: books a serial, sees fees and schedule, follows the live queue, gets an SMS when their turn is near.
2. Assistant: runs the queue for one chamber from a mobile phone, adds phone and walk-in patients, marks status.
3. Doctor (owner): edits profile, chambers, schedule and fees once; writes and prints prescriptions.

## Product principles (must hold everywhere)
1. Transparency: fees, follow-up fee, chamber schedule and daily capacity are public on the doctor's page.
2. Fair queue: queue order equals booking order. Any change of order (emergency, late arrival) requires a written reason and is stored in an append-only log. The public queue page shows token numbers and masked names only.
3. Push, not pull: when the queue moves, the patient is told by SMS. Patients should not need a smartphone or an app.
4. Write once: chamber, schedule and fee data entered by the doctor feed the public page, the queue and the prescription header from the same tables.
5. Doctor owns the brand: the public page looks like the doctor's own website, not a marketplace listing.

## MVP scope (Kiroween build)
In:
- Doctor public page (bn/en): photo, name, degrees, expertise, experience, chambers with address, days, hours, capacity, fees, assistant phone, "today's chamber".
- Online serial booking with token number and estimated time.
- Public live queue page per chamber session.
- Simulated SMS outbox (booking confirmed, turn approaching, doctor delayed).
- Assistant mobile queue view.
- Doctor settings: profile, chambers, schedule, fees.
- Prescription: ENT template, dose shorthand to Bengali sentence, print on a pre-printed pad (body only) or a full A5 page.

Out (do not build now): voice or AI features, payments, subscriptions, real SMS gateway, reviews, full medicine database, multi-doctor admin, offline mode.

## Data rule
All patients, phones and prescriptions in this repo are fictional demo data. Never add real patient information.
