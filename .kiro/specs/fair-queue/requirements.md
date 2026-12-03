# Requirements: Fair Queue

## Introduction
A doctor sees patients in a chamber session (one chamber, one date). Patients book a serial online or by the assistant. The queue must be visible, ordered by booking, and any change of order must be explained and logged. Patients are told by SMS when their turn is near.

## Glossary
- Session: one chamber on one date, with a start time, daily capacity and average minutes per patient.
- Token: the serial number of a patient within a session, starting at 1.
- Queue order: the position used to call patients. By default equal to the token.

## Requirements

### R1: Booking and tokens
**User story:** As a patient, I want to book a serial and get a token number, so that I know my place.
1. WHEN a patient books a session that is open and below capacity, THE system SHALL create an appointment with the next token number of that session.
2. THE system SHALL never give the same token number to two appointments of the same session, even when bookings arrive at the same time.
3. WHEN a session has reached its daily capacity, THE system SHALL reject new bookings with a clear message.
4. WHEN a booking is created, THE system SHALL record a "booked" event and queue a confirmation SMS containing the token and the estimated time.

### R2: Queue order
**User story:** As a patient, I want the queue to follow booking order, so that nobody jumps the line unseen.
1. THE queue order of new appointments SHALL equal their token order.
2. WHEN an assistant moves a patient ahead of others, THE system SHALL require a non-empty written reason.
3. WHEN a move is made, THE system SHALL change only the moved patient's position relative to the others, and SHALL keep the relative order of all other patients.
4. THE system SHALL store every move as an event with the reason, the actor and the time. Events SHALL NOT be edited or deleted.

### R3: Status
1. THE appointment status SHALL be one of: waiting, in_room, done, absent, report_only.
2. At most one appointment per session SHALL be in_room at a time.
3. WHEN an appointment becomes done or absent, THE system SHALL queue SMS to the patients whose turn is now near (see R5).

### R4: Public live queue
**User story:** As a patient, I want to see the live queue without logging in.
1. THE public queue page SHALL show the token being served now, and for each waiting token the masked name and status.
2. THE public queue page SHALL NOT show phone numbers or any medical data.
3. Names SHALL be masked to the first letter of each word followed by "***".
4. THE page SHALL update without a manual refresh.

### R5: Estimated time and SMS
1. THE estimated time of a waiting patient SHALL be the later of now and the session start time, plus the number of waiting patients ahead multiplied by the average minutes per patient.
2. THE estimated time SHALL never be earlier than that of a patient ahead in the queue.
3. WHEN a patient has 3 or fewer waiting patients ahead, THE system SHALL queue a "turn approaching" SMS once for that patient.
4. WHEN the doctor marks the session as delayed, THE system SHALL queue a "delayed" SMS to all waiting patients with the note.
5. SMS SHALL be written to the sms_outbox table through the SmsProvider interface. The MVP provider is simulated.

### R6: Roles
1. Only the doctor and assistants of the chamber SHALL be able to read patient phone numbers, change status or move patients.
2. Anyone SHALL be able to book (through the booking function only) and read the public queue.
