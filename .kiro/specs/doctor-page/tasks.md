# Tasks: Doctor Page

- [ ] 1. Formatting helpers
  - [ ] 1.1 Implement `toBengaliDigits`, `formatWeekdays`, `formatTimeRange` in `src/domain/format/`
    - _Requirements: R3_
  - [ ]* 1.2 Property tests P1 and P2 in `tests/domain/format.test.ts`
    - _Requirements: R3_

- [ ] 2. Page
  - [ ] 2.1 i18n setup with `bn.json` and `en.json` and the language toggle
    - _Requirements: R3_
  - [ ] 2.2 `DoctorPage` with `DoctorHero` and `ChamberCard`, data from `src/lib/db/`
    - _Requirements: R1, R2_
    - Route: serve `DoctorPage` at `/`. Move the existing demo hub (`HomePage`) to `/demo` and add a small "Demo hub (for judges)" link in the doctor page footer. Load the doctor where `slug = 'demo-doctor'` (doctors and chambers are publicly readable). Reuse the open-session lookup in `src/lib/db/sessions.ts` for the "See live queue" link. Bengali is the default language.
  - [ ] 2.3 Page title and description, phone-width layout check
    - _Requirements: R4_
