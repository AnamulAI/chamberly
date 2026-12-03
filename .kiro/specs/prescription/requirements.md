# Requirements: Prescription

## Intro
The doctor writes a prescription from an ENT template. Dose shorthand (for example "1+0+1") is turned into plain Bengali by a deterministic function, never by AI. The prescription prints on the doctor's existing pre-printed pad. All patients and drugs in the demo are fictional.

## Requirements

### R1: Writing a prescription
1. The doctor picks an appointment from today's session and sees the patient name, token and date.
2. The form has: chief complaint, diagnosis, medicine lines, advice, and next visit.
3. Each medicine line has: name (free text), dose shorthand, meal timing (before / after / any), and duration in days.
4. An ENT template pre-fills common advice lines that the doctor can edit or remove.

### R2: Dose text
1. `doseText` accepts shorthand of three slots (morning, noon, night) such as "1+0+1" or "1/2+0+1/2".
2. It returns Bengali text, for example "সকালে ১টি, রাতে ১টি", followed by the meal timing and the duration ("৭ দিন").
3. If the input does not match the accepted pattern, it returns an explicit "unrecognised" result, and the screen shows the original text with a warning. The function never guesses.
4. Bengali digits are used in the output.

### R3: Printing
1. Two print layouts: "pre-printed pad" (prints only patient, date and the prescription body) and "full A5" (also prints doctor name and BMDC number).
2. Pad mode is allowed only after the doctor confirms once, in settings, that the pad already shows their name and registration number. Otherwise full A5 is used.
3. Pad margins (top offset, left offset) are adjustable and saved.
4. Every printout shows the patient name, the date and the doctor's name and registration number (on the pad or printed).

### R4: Safety
1. The software makes no clinical suggestions: no drug recommendations, no interaction or dose checks.
2. Prescriptions are visible only to the doctor and staff of that chamber.

### R5: Out of scope
Medicine database, AI-written prescriptions, voice input, e-signature and storing prescriptions long term are not part of this build.
