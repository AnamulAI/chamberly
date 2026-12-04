# Tasks: Experience

- [ ] 1. Foundations
  - [x] 1.1 Add `lucide-react`; build `DoctorMark`, `ChamberlyMark`, `DoctorAvatar` SVG components; `useReveal` and `useFlip` hooks with reduced-motion support
    - _Requirements: R1.1, R2.1, R7.1_
  - [x] 1.2 Typed `DoctorProfile` in `src/lib/db/doctors.ts` reading `doctors.profile` with safe defaults; `src/lib/db/demo.ts` with `resetDemoQueue()`
    - _Requirements: R2, R3, R5.4_
  - [x] 1.3 `SiteHeader` (sticky, brand mark, links, Book button, language toggle), `MobileMenu`, `SiteFooter`, `Breadcrumbs`, `BackLink`, `JudgeTourButton`; use them on every page through `PageShell`
    - _Requirements: R1, R6.3_
  - [x] 1.4 `scripts/check-i18n.mjs`, `check:i18n` script and the `check-i18n` Kiro hook; fix any missing keys it finds
    - _Requirements: R7.3_

- [x] 2. Doctor website
  - [x] 2.1 Doctor home `/`: HeroSection with avatar and TodayCard (live, 5 s), TrustRow, HowItWorks, ServicesGrid, Chambers with WeekStrip, Faq, About teaser; scroll reveal and hover lift
    - _Requirements: R2, R7.1_
  - [x] 2.2 About page `/about` with avatar, about text, education timeline, expertise, languages, BMDC, sample label and call to action
    - _Requirements: R3_

- [ ] 3. Patient journey
  - [ ] 3.1 Booking page with chamber summary; confirmation screen with token, ETA from `estimateEta` and the three next actions
    - _Requirements: R4.1, R4.2_
  - [ ] 3.2 Live queue page: chamber header, per-row ETA, inline move reason, Book and back links
    - _Requirements: R4.3_

- [ ] 4. Staff and judge journeys
  - [ ] 4.1 `/assistant` sessions list and post-login redirect; assistant header quick links; compact rows on phones
    - _Requirements: R5.1, R5.3_
  - [ ] 4.2 "Add patient" form (Phone booking / Walk-in) and "Reset demo queue" button with confirm
    - _Requirements: R5.2, R5.4_
  - [ ] 4.3 Judge tour `/demo` with steps, deep links, credentials with copy buttons and "Sign in as demo assistant"
    - _Requirements: R6.1_
  - [ ] 4.4 Demo studio `/demo/studio/:sessionId` with three panes (iframes), stacked on phones; link it from the tour and the assistant header
    - _Requirements: R6.2_

- [ ] 5. Quality pass
  - [ ] 5.1 Check every route at 360 px and 1280 px, focus states, contrast, loading/empty/error states; run `npm run check:i18n`, `npm run build`, `npm test` and fix all failures
    - _Requirements: R7_
