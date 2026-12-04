# Design: Experience

Follow `.kiro/steering/design.md` for colours, type, motion and quality rules.

## Routes
| Route | Page | Parent (back link) |
|---|---|---|
| `/` | DoctorHomePage | none |
| `/about` | AboutPage | `/` |
| `/book/:chamberId` | BookingPage (form + confirmation state) | `/#chambers` |
| `/q/:sessionId` | QueuePage | `/` |
| `/login` | LoginPage | `/` |
| `/assistant` | AssistantSessionsPage | `/` |
| `/assistant/:sessionId` | AssistantPage | `/assistant` |
| `/demo` | JudgeTourPage | `/` |
| `/demo/studio/:sessionId` | DemoStudioPage | `/demo` |
| `/demo/sms/:sessionId` | SmsOutboxPage | `/demo` |

## Data
- `doctors.profile` (jsonb, migration 004) holds bilingual content: `brand.monogram`, `brand.tagline`, `title`, `about`, `education[]`, `services[] {icon, bn, en}`, `languages`, `faq[] {q, a}`. Read it through `src/lib/db/doctors.ts` with a typed `DoctorProfile` and safe defaults when a field is missing.
- `reset_demo_queue()` (security definer, staff only) returns the session id. Call it with `supabase.rpc` from `src/lib/db/demo.ts`.
- Today card and ETA use existing helpers: `listOpenSessions`, `getOpenSessionForChamber`, `listPublicQueue`, `estimateEta`.

## Components (new, in `src/components/`)
- `brand/DoctorMark` (monogram logo SVG: rounded square, brand gradient, initials, small stethoscope curve), `brand/ChamberlyMark` (small product mark for "Powered by").
- `illustrations/DoctorAvatar` (original flat SVG: doctor in white coat with stethoscope, neutral face, brand colours; no real person).
- `layout/SiteHeader`, `layout/MobileMenu`, `layout/SiteFooter`, `layout/Breadcrumbs`, `layout/BackLink`, `layout/JudgeTourButton`.
- `home/HeroSection`, `home/TodayCard`, `home/TrustRow`, `home/HowItWorks`, `home/ServicesGrid`, `home/ChamberCard` (replaces old), `home/WeekStrip`, `home/Faq`.
- `motion/useReveal` (IntersectionObserver), `motion/useFlip` (row animation, shared by queue and assistant).
- Icons: `lucide-react` (MIT). Map service icon names: ear, wind, mic, file-text, stethoscope.

## i18n check
`scripts/check-i18n.mjs` scans `src/**/*.tsx` for `t('key')` and `t("key")`, compares with `bn.json` and `en.json`, prints missing keys and exits 1 when any is missing. Add `"check:i18n"` to package.json. Hook `.kiro/hooks/check-i18n.kiro.hook` runs it when files in `src/` or `src/i18n/` are saved.
