---
inclusion: always
---

# Medical safety and privacy rules

These rules are not optional. If a task conflicts with them, stop and ask.

1. No clinical decisions by software. The app never suggests, adds or changes a medicine, dose, diagnosis or test. Only the doctor enters them. Templates are pre-filled text the doctor chose earlier and must review.
2. Dose text is deterministic. Converting shorthand like "1+0+1" into Bengali instructions is done by a pure function with fixed rules and tests, never by an AI model.
3. Unknown input is shown, not guessed. If a dose shorthand cannot be parsed, show the original text and a warning. Do not invent a meaning.
4. Every printed prescription shows the doctor's name and registration number, the date, and the patient's name and age as entered.
5. Privacy on public pages: the live queue shows token numbers and masked names only (for example "R*** K***"). Phone numbers and medical data never appear on public pages.
6. Patient data is visible only to that doctor's own staff, enforced by RLS.
7. No real patient data anywhere in the repo, seed files, screenshots or tests. Use clearly fictional names.
8. No reviews or ratings are shown unless they come from real patients. Demo content must be labelled as sample.
9. The queue log is append-only. Order changes are never deleted or edited, only added with a reason.
