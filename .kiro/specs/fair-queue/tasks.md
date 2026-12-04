# Tasks: Fair Queue

- [x] 1. Domain logic and property tests
  - [x] 1.1 Implement `nextToken`, `canBook`, `maskName`, `approaching` in `src/domain/queue/`
    - _Requirements: R1.1, R1.3, R4.3, R5.3_
  - [x] 1.2 Implement `orderedWaiting`, `moveBefore` (reason required) and `estimateEta`
    - _Requirements: R2.2, R2.3, R5.1, R5.2_
  - [x] 1.3 Write fast-check property tests P1 to P7 in `tests/domain/queue.test.ts`
    - _Requirements: R1, R2, R4, R5_

- [x] 2. Database
  - [x] 2.1 Apply `supabase/migrations/001_schema.sql` and `supabase/seed.sql` (fictional data) _(applied manually in the Supabase SQL Editor)_
    - _Requirements: R1, R2, R6_
  - [x] 2.2 Typed data functions in `src/lib/db/queue.ts`: `bookAppointment`, `listPublicQueue`, `setStatus`, `moveAppointment`
    - _Requirements: R1.1, R2.4, R3.1_

- [~] 3. SMS
  - [x] 3.1 `SmsProvider` interface and `SimulatedSmsProvider` writing to `sms_outbox`
    - _Requirements: R5.5_
  - [x] 3.2 `queueApproachingSms` and delayed notice
    - _Requirements: R5.3, R5.4_

- [x] 4. Screens
  - [x] 4.1 Public live queue page `/q/:sessionId` refreshing `public_queue` every 5 seconds (polling)
    - _Requirements: R4_
  - [x] 4.2 Booking page `/book/:chamberId`
    - _Requirements: R1_
  - [x] 4.3 Assistant mobile queue view with status buttons and move-with-reason dialog
    - _Requirements: R2, R3_
  - [x] 4.4 Demo phone panel that shows the simulated SMS messages
    - _Requirements: R5.5_
  - [ ] 4.5 Privacy note in the move-with-reason dialog: the reason is shown publicly on the live queue, so tell the assistant not to write medical details or full names (e.g. "Everyone in the queue can see this reason. Do not write medical details.")
    - _Requirements: R2.3, R4_
