# Requirements: Experience (doctor website + connected product)

## Intro
Turn Chamberly into one complete, connected product. The public side must feel like a real, premium website of one doctor (the doctor owns the brand; Chamberly is a small "Powered by" line). The patient, staff and judge journeys must connect so nobody has to type a URL. Built for the Kiroween judging criteria: impact, Kiro use, design (complete and coherent experience), idea, presentation. All content is fictional sample data.

## Requirements

### R1: Doctor brand and navigation
1. Every public page shows a sticky header with the doctor's brand mark (monogram logo from `profile.brand.monogram`), the doctor's name, links Home, About, Chambers, Live queue, a primary "Book a serial" button and the language toggle. On phones the links collapse into a menu sheet.
2. Every page except the doctor home shows a back link to its logical parent and a breadcrumb (for example Home › Chambers › Book).
3. The footer shows the doctor's chambers with phone numbers, quick links, the line "Demo with fictional data. SMS messages are simulated.", "Powered by Chamberly" and a link to the Judge tour.

### R2: Doctor home page (`/`)
1. Hero: brand tagline, name (Bengali and English), title, BMDC number, experience, expertise chips, an original illustrated doctor avatar (SVG, no photo of a real person), and two actions: "Book a serial" and "See today's live queue".
2. "Today" card in the hero: if a chamber has an open session today, show the chamber name, hours, the token being served now and how many are waiting, updating every 5 seconds, with a link to the live queue. Otherwise show the next chamber day.
3. Trust row with icons: Fair queue (reasons are public), SMS updates for any phone, Fees shown upfront. No ratings, reviews, patient counts or awards.
4. "How the serial works" section: 4 steps with icons: Book, Get a token and SMS, Watch the live queue, Every reorder shows a reason.
5. Services section from `profile.services`, each with a medical icon.
6. Chambers section: one card per chamber with address, a 7-day strip that highlights the chamber's days and today, hours, fees, follow-up validity, daily capacity, phone, and actions Book / Live queue (live queue only when open today).
7. FAQ section from `profile.faq` as an accessible accordion.
8. Short About teaser with a link to the About page.

### R3: About page (`/about`)
1. Avatar beside the about text from `profile.about`, then education as a timeline from `profile.education`, expertise, languages and BMDC number, and a "Book a serial" call to action.
2. A visible "Sample profile (fictional)" label.

### R4: Patient journey
1. Booking page shows the chamber summary (name, today's hours, fee) next to the form.
2. After booking: a confirmation screen with the token, the estimated time from `estimateEta` (with "This is an estimate" note), and next actions: "Track the live queue", "See the SMS on the demo phone", "Back to doctor".
3. Live queue page: header with chamber name and date, "Now serving", the waiting list with each row's estimated time, the "Moved ahead" reason inline under its row, and links to Book and back to the doctor.

### R5: Staff journey
1. `/assistant` lists the staff member's open sessions and links to each; after login the user lands there (or on `?next`).
2. The assistant view adds an "Add patient" form (name, phone, Phone booking / Walk-in) using `bookAppointment` with source `phone` or `walk_in`.
3. The assistant header has quick links: Public queue, Demo phone, Judge tour, Sign out. Rows are compact on phones.
4. A "Reset demo queue" button (with confirm) calls the `reset_demo_queue` database function and reloads.

### R6: Judge tour and demo studio
1. `/demo` becomes a guided Judge tour: numbered steps with deep links (doctor site, book, live queue, staff login, move with reason, demo phone), the demo credentials shown with copy buttons and a "Sign in as demo assistant" button that fills the login form.
2. `/demo/studio/:sessionId` shows three panes side by side on desktop (assistant, public live queue, demo phone) using same-origin iframes, stacked on phones, so one action can be seen in all three places at once.
3. A small floating "Judge tour" button appears on every page and opens a panel with the steps.

### R7: Motion and quality
1. Sections and cards reveal on scroll, cards lift on hover, "Now serving" animates when it changes, queue rows animate to new positions, SMS bubbles slide in, all within 150–300 ms and disabled under `prefers-reduced-motion`.
2. No horizontal scroll at 360 px, tap targets at least 44 px, visible focus, contrast at least 4.5:1, designed loading, empty and error states.
3. All visible text uses i18n keys in `bn.json` and `en.json`; Bengali digits in Bengali mode. A check script fails when a key used in code is missing in either file, and a Kiro hook runs it on save.

### R8: Out of scope
Doctor settings editor, prescription, payments, real SMS, reviews.
