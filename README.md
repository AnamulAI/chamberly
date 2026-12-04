# Chamberly

A doctor's own website plus a **fair, transparent patient queue** for specialist doctors in Bangladesh.

Built with [Kiro](https://kiro.dev) for the Kiroween 2026 hackathon (Frankenstein category). MIT licensed. All data in this project is fictional. The demo doctor's photo is AI-generated and does not show a real person.

**Live demo:** https://chamberly.lcino.com (judge tour at `/demo`, product page at `/for-doctors`). Backup URL: https://chamberly.ahdev.workers.dev

Chamberly is a product of [Lcino](https://lcino.com/), founded by Mohammad Anamul Hoque.

## Demo video (under 3 minutes)

[![Watch the Chamberly demo video](https://img.youtube.com/vi/z5pO5NmvfqY/maxresdefault.jpg)](https://youtu.be/z5pO5NmvfqY)

Devpost: Kiroween 2026 submission. The opening footage and the doctor's photo are AI-generated; the voiceover is an AI clone of the creator's voice.

## The problem

In a doctor's chamber a patient takes a paper serial and waits, not knowing their place. Nobody can tell if someone was let in ahead of them, or why. Patients with basic phones get no updates at all.

## What Chamberly does

- **Doctor's own page** (`/`): profile, chambers, schedule and fees. Bengali by default, English toggle. No reviews or ratings.
- **Book a serial** (`/book/:chamberId`): name and phone, instant token number.
- **Public live queue** (`/q/:sessionId`): token numbers and **masked names only** (no phone numbers), refreshed every 5 seconds.
- **Fair queue:** any change of order needs a written reason. The reason is shown publicly as "Moved ahead", and every change is kept in an **append-only log** (the database refuses edits and deletes).
- **Assistant view** (`/assistant/:sessionId`, login required): move patients through the states (waiting, in room, done, absent, report only), move a patient up with a reason, send a delay notice.
- **Readable prescription** (`/assistant/:sessionId/rx/:appointmentId`, staff only): the doctor types dose shorthand such as `1+0+1`, and Chamberly prints it in plain Bengali, for example "সকালে ১টি, রাতে ১টি · খাবারের পরে · ৭ দিন", so a pharmacy in the patient's village can read it. The text is produced by a fixed rule, never by AI, and anything it does not recognise is shown as typed with a warning. It prints on the doctor's pre-printed pad or on a full A5 page. No medicine list, no suggestions, nothing stored.
- **Simulated SMS "push"** for patients with basic phones: when a turn is near, a message is written to an outbox and shown on a **demo phone panel** (`/demo/sms/:sessionId`). **No real SMS is sent.** It is always labelled "Simulated".

## Testing instructions for judges (about 5 minutes)

Everything is fictional. No sign-up is needed for steps 1 to 3.

1. Open https://chamberly.lcino.com. This is the doctor's page. Try the English / Bengali toggle.
2. Open the **Demo hub** link at the bottom (or go to `/demo`). It lists the open demo session with four buttons.
3. Click **Book a slot**, enter any fictional name and a phone like `01700000999`, confirm. You get a token number.
4. Click **Live queue**. You see the token, masked names, and the patient who was moved ahead with the public reason.
5. Click **Staff login** and sign in with the demo account:
   - Email: `demo.assistant@chamberly.example`
   - Password: `ChamberlyDemo-7Qk4x`
6. In the Assistant view:
   - Press **Move up** on a waiting patient, choose who they go before, and try an **empty reason**: it is refused. Enter a reason and confirm.
   - Open **Live queue** in another tab: the row moves and shows "Moved ahead" with the reason.
   - Mark the patient who is currently "In room" as **Done**, then check **Demo phone** (`/demo/sms/...`): "Turn approaching" messages appear for the next patients. These are simulated.
7. The demo data can be changed by other testers. It resets automatically every night at 00:00 Bangladesh time (a database job), and staff can press **Reset demo** in the assistant view at any time.
8. Advance booking: on the doctor page, press **Book a serial** on Demo Chamber Two. You can pick its next day, or a slot at the doctor's other chamber.
9. On the live queue, type your token in **Find my serial** to see how many patients are ahead and your estimated time. The banner at the top shows whether the doctor is in the chamber or running late.

The demo accounts only have access to the fictional demo chambers.

## How Kiro was used

The `.kiro/` folder is part of this repository.

- **Steering** (`.kiro/steering/`): `product`, `tech`, `structure`, `medical-safety` and `design`. They apply to every session. For example, `design.md` defines the colour tokens, fonts, motion rules and quality bar, and `medical-safety.md` keeps the app away from clinical decisions.
- **Specs** (`.kiro/specs/`): `fair-queue`, `doctor-page`, `experience` and `prescription` were built task by task from requirements, design and tasks.
- **Hooks** (`.kiro/hooks/`): run the domain tests on every save, review database migrations, check medical-safety rules, and check that every translation key exists in both Bengali and English. The last hook was added after a real bug: the demo phone once showed raw keys like `smsKindBooked`.
- **Property-based tests** (fast-check): the queue rules (ordering, masking, reasoned moves, ETA) and the formatting helpers have properties that hold for any input. 60 tests pass.

Honesty note: the steering files and specs were drafted with help from Claude (Anthropic's assistant) and then used in Kiro. The application code was written and tested inside Kiro. After the Kiro credits ran out on the last evening, a few small fixes (judge-tour and navigation links, the embedded mode of the demo studio panes, the staff header layout, footer spacing, and factual corrections on the product page) were made with Claude's help; they are in the final commits and marked as such. The database schema and seed SQL were drafted outside Kiro and run in Supabase.

## Tech

React 18, Vite, TypeScript (strict), Tailwind CSS. Supabase (Postgres, row level security, Auth). Deployed on Cloudflare Workers (static assets) at chamberly.lcino.com.

- Domain rules are pure functions in `src/domain/` with tests in `tests/`.
- All database access is in `src/lib/db/`. The browser uses only the **publishable** key. No secret key is used anywhere.
- The public queue reads a database view with masked names. Reordering is an atomic, logged action.
- SMS goes through a `SmsProvider` interface. The only provider is a simulated one, so a real gateway can be added later without changing the app.

## Run it yourself

```bash
git clone https://github.com/AnamulAI/chamberly
cd chamberly
npm install
cp .env.example .env.local   # then fill in your Supabase URL and publishable key
npm run dev
npm test
```

Database: create a Supabase project, run `supabase/migrations/001` to `006` in order in the SQL editor, create the two demo users in Authentication (`demo.doctor@...` and `demo.assistant@...`), then run `supabase/seed.sql`. To reset the demo queue at any time, run `supabase/reset_demo.sql`.

## Roadmap

- Follow-up tracking: remind patients when their follow-up window is ending.
- Saving prescriptions to the patient's record (this version prints only).
- A real SMS gateway behind the existing `SmsProvider` interface.
- Per-doctor sign-up and custom domains.

## License

MIT, see [LICENSE](LICENSE).
