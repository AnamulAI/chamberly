# Requirements: Doctor Page

## Intro
The doctor's own public page. It is the personal-brand side of Chamberly: a patient finds the doctor, sees each chamber, and books a serial. All demo content is fictional and labelled as a sample.

## Requirements

### R1: Profile
1. The page at `/` shows the doctor's Bengali and English name, title, BMDC number, degrees, expertise and experience, read from `doctors`.
2. If the doctor is the demo profile, a visible "Sample profile (fictional)" label is shown.
3. No reviews, ratings or testimonials are shown anywhere.

### R2: Chambers
1. Each chamber shows name, address, room, weekly days and hours, new / follow-up / report fees, follow-up validity in days, and serial phone.
2. Each chamber has a "Book a serial" button linking to `/book/:chamberId`.
3. If a chamber has an open session today, a "See live queue" link to `/q/:sessionId` is shown.

### R3: Language and time
1. Bengali is the default language; an English toggle switches all text from `bn.json` / `en.json`.
2. All times are shown in Asia/Dhaka.

### R4: Discoverability
1. The page sets a title and description in the page head, using the doctor's name and expertise.
2. The page works on a small phone screen without horizontal scrolling.

### R5: Out of scope
Custom domain setup, blog, payments, online consultation and review collection are not part of this build.
