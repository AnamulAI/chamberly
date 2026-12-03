---
inclusion: always
---

# Project structure

```
/
├── .kiro/
│   ├── steering/        product, tech, structure, medical-safety
│   ├── specs/           one folder per feature (requirements, design, tasks)
│   └── hooks/           agent hooks
├── supabase/
│   ├── migrations/      SQL schema and RLS policies, numbered
│   └── seed.sql         fictional demo data only
├── src/
│   ├── domain/          pure logic: queue, token, eta, dose-text (property-tested)
│   ├── lib/db/          typed Supabase data functions
│   ├── lib/sms/         SmsProvider interface + SimulatedSmsProvider
│   ├── i18n/            bn.json, en.json
│   ├── components/      shared UI
│   ├── pages/
│   │   ├── public/      doctor page, booking, live queue
│   │   ├── assistant/   mobile queue view
│   │   └── doctor/      settings, prescription
│   └── print/           print layouts (pre-printed pad, full A5)
├── tests/               mirrors src/domain
├── LICENSE              MIT
└── README.md
```

## Routes
- `/` doctor public page
- `/book/:chamberId` serial booking
- `/q/:sessionId` public live queue (no login)
- `/assistant` assistant queue view (login)
- `/doctor` doctor settings and prescriptions (login)

## Naming
- Files: kebab-case. React components: PascalCase. Database: snake_case.
- One feature spec folder per route group: `doctor-page`, `fair-queue` (includes the assistant mobile view), `prescription`.
