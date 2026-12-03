# Chamberly

A doctor-owned personal-brand website plus a transparent "fair queue" digital chamber for specialist doctors in Bangladesh.

Built with [Kiro](https://kiro.dev) for the Kiroween 2026 hackathon. Licensed under the MIT License.

> Status: work in progress. This README will be completed before submission.

## The idea

A patient in a chamber takes a paper serial and waits without knowing their place in the line. Chamberly makes the queue visible:

- Public live queue with masked names (no phone numbers shown).
- Fair queue: any reordering needs a written reason, kept in an append-only log.
- Simulated SMS "push" for patients with basic phones (demo only: messages appear in a demo phone panel; no real SMS is sent).
- Assistant mobile view and a prescription page that prints on a pre-printed pad.

All data in this project is fictional.

## How Kiro is used

The `.kiro/` folder at the root of this repository holds the Kiro work:

- `.kiro/steering/` — product, tech, structure and medical-safety rules that guide every Kiro session.
- `.kiro/specs/` — requirements, design and tasks for each feature (starting with `fair-queue`).
- `.kiro/hooks/` — agent hooks (added during the build).

## Database

`supabase/migrations/001_schema.sql` creates the schema, row level security and the booking function.

`supabase/seed.sql` adds fictional demo data. Before running it, create two users in Supabase Authentication: `demo.doctor@chamberly.example` and `demo.assistant@chamberly.example`.

## Testing instructions for judges

To be added before submission: live URL, demo login, and steps to try the queue (in English).

## License

MIT — see [LICENSE](LICENSE).
