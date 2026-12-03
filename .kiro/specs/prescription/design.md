# Design: Prescription

## Overview
Pure functions in `src/domain/dose/` do all dose logic. The page `src/pages/doctor/Prescription.tsx` holds the form. Print layouts live in `src/print/` and use CSS `@page` and `@media print`.

## Functions
- `parseDose(input: string)`: returns `{ ok: true, slots: [Fraction, Fraction, Fraction] }` or `{ ok: false }`. Accepted: three slots joined by "+"; each slot is a whole number 0-9, or "1/2". Spaces are ignored.
- `doseText(input: string, timing: 'before' | 'after' | 'any', days: number)`: returns `{ ok: true, text }` or `{ ok: false, original }`.
- `toBengaliDigits(text)`: shared with the doctor-page spec.

## Text rules
- Slot labels: morning "সকালে", noon "দুপুরে", night "রাতে".
- Slots with 0 are left out.
- Quantity: whole number n gives "n টি" in Bengali digits; "1/2" gives "আধা টি".
- Timing: before "খাবারের আগে", after "খাবারের পরে", any adds nothing.
- Duration: "N দিন".

## Print
- Pad mode: absolutely positioned body inside the margins; no header.
- Full A5 mode: header with doctor name, degrees, BMDC number, chamber name.

## Properties
- P1: `parseDose` never returns ok for input outside the accepted pattern.
- P2: For every accepted input, `doseText` is ok and mentions each non-zero slot exactly once.
- P3: For every accepted input, `doseText` output contains no ASCII digits.
- P4: For input with all slots zero, or an empty string, `doseText` is not ok.

## Testing
Property tests P1 to P4 in `tests/domain/dose.test.ts` with fast-check, plus a few fixed examples ("1+0+1", "1/2+0+1/2", "abc").
