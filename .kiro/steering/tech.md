---
inclusion: always
---

# Tech stack and working rules

## Stack (do not change without asking)
- React 18 + Vite + TypeScript (strict mode), React Router
- Tailwind CSS
- Supabase: Postgres, Row Level Security, Auth (email magic link), polling every 5 seconds for the public live queue (anonymous visitors cannot use Realtime on RLS-protected data)
- Tests: Vitest; fast-check for property-based tests
- Deploy: Cloudflare Pages (static build, SPA fallback)
- Fonts: Hind Siliguri (UI, Bengali), Noto Sans Bengali (print), Inter (English)

## Conventions
- All database access goes through typed functions in `src/lib/db/`. Components never call Supabase directly.
- Security is enforced with RLS policies in SQL migrations, not only in the UI.
- SMS goes through the `SmsProvider` interface. The only implementation for now is `SimulatedSmsProvider`, which writes rows to the `sms_outbox` table and shows them in the demo phone panel.
- Pure business logic (queue ordering, token assignment, ETA, dose text) lives in `src/domain/` as pure functions with no React or Supabase imports, so it can be property-tested.
- i18n: Bengali is the default language, English is available with a toggle. All UI text comes from `src/i18n/bn.json` and `src/i18n/en.json`. No hard-coded UI strings.
- Dates and times use the Asia/Dhaka time zone.

## Credit-saving rules for the agent
- Make the smallest change that completes the task. Do not refactor unrelated code.
- Do not create summary, report, notes or extra README files unless a task asks for them.
- Do not create one-off validation scripts. Use the existing test setup.
- Ask before adding any new npm dependency.
- When a task is done, stop. Do not suggest or start follow-up work.

## Environment variables
- The app reads `VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY` from `.env.local` (never committed; `.env*` is in `.gitignore`).
- Only the publishable key is used in the app. Never use or mention a Supabase secret or service_role key in code, specs or commits.
- Provide `.env.example` with the two names and empty values.
