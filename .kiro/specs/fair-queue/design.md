# Design: Fair Queue

## Overview
Pure TypeScript functions in `src/domain/queue/` hold all rules. Supabase stores data; a SQL function `book_appointment` assigns tokens atomically; a view `public_queue` exposes only masked data. The public page polls it every 5 seconds.

## Domain functions (pure, no React, no Supabase)
```ts
type Status = 'waiting' | 'in_room' | 'done' | 'absent' | 'report_only';
interface Appt { id: string; token: number; order: number; status: Status; name: string }

nextToken(existingTokens: number[]): number            // max + 1, or 1
canBook(count: number, cap: number, open: boolean): boolean
orderedWaiting(appts: Appt[]): Appt[]                  // status waiting, sorted by order
moveBefore(appts: Appt[], id: string, beforeId: string, reason: string): Appt[]
   // throws if reason is blank; changes only the moved item's relative position
estimateEta(now: Date, start: Date, ahead: number, avgMin: number): Date
maskName(name: string): string                         // "Rahim Khan" -> "R*** K***"
approaching(ahead: number, alreadySent: boolean): boolean   // ahead <= 3 && !alreadySent
```

## Data model (see supabase/migrations/001_schema.sql)
doctors, chambers, chamber_schedules, chamber_staff, sessions, appointments, queue_events (append-only, trigger blocks update and delete), sms_outbox. Queue order is a numeric column so a move can place a patient between two neighbours.

## Flow
1. Patient opens `/book/:chamberId`, chooses a session, enters name and phone.
2. Client calls `book_appointment(session, name, phone)`. The function locks the session row, checks capacity, assigns the next token, writes the "booked" event and the confirmation SMS row.
3. Assistant uses `/assistant`: changes status, moves a patient (reason required, written to queue_events).
4. After each status change, the client calls `queueApproachingSms(sessionId)` which inserts one "approaching" row per patient who newly has 3 or fewer ahead.
5. `/q/:sessionId` reads `public_queue` and polls it every 5 seconds. Polling is used because a view and RLS-protected tables cannot stream to anonymous visitors.

## Correctness properties (fast-check)
- P1 Token uniqueness: for any sequence of bookings, all tokens in a session are distinct and equal 1..n.
- P2 Move preserves others: after `moveBefore`, removing the moved item leaves the relative order of all other items unchanged.
- P3 Move needs a reason: `moveBefore` with a blank or whitespace reason always throws.
- P4 ETA monotonic: for any queue, estimated times are non-decreasing along queue order and never before now.
- P5 Masking never leaks: `maskName(x)` never contains more than one consecutive letter of any word and never contains digits from a phone number.
- P6 Capacity: `canBook` is false whenever count >= cap.
- P7 Approaching once: `approaching` is false when alreadySent is true.

## Testing
Vitest unit tests for examples, fast-check for P1 to P7, one SQL test that two concurrent bookings never share a token (run against local Supabase if time allows).

## Persisting a move (used by task 2.2)
`moveAppointment` in `src/lib/db/queue.ts` must change only the moved row:
1. Insert the `moved` event first, with the reason. The database rejects a blank reason, so a bad request changes nothing.
2. Then update only the moved row's `queue_order` to the midpoint between the previous waiting neighbour's `queue_order` and the target's `queue_order` (use target minus 1 when there is no previous neighbour).
3. Do not renumber other rows.

`moveBefore` is the in-memory rule used for previews and tests. Moving a patient before themselves is an error and must throw.
