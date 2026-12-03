# Design: Doctor Page

## Overview
One React page, `src/pages/public/DoctorPage.tsx`, reads `doctors`, `chambers`, `chamber_schedules` and today's `sessions` through `src/lib/db/`. It has no logic of its own beyond formatting.

## Data flow
1. Load the doctor by `slug` (default `demo-doctor`).
2. Load chambers, schedules and today's open session per chamber.
3. Render profile, then one card per chamber.

## Components
- `DoctorHero`: names, title, BMDC, degrees, expertise.
- `ChamberCard`: address, schedule table, fees, buttons.
- `LanguageToggle`: switches the i18n language and stores the choice.

## Formatting helpers (pure, in `src/domain/format/`)
- `formatWeekdays(weekdays: number[], lang)`: 0 = Sunday. Example: [0,2,4] gives "Sun, Tue, Thu" or the Bengali names.
- `formatTimeRange(start, end, lang)`: 12-hour time, Bengali digits when `lang` is `bn`.
- `toBengaliDigits(text)`: replaces 0-9 with ০-৯.

## Properties
- P1: `toBengaliDigits` changes only ASCII digits and leaves every other character unchanged.
- P2: `formatWeekdays` output order is always Sunday to Saturday, regardless of input order, with no duplicates.

## Testing
Property tests for P1 and P2 in `tests/domain/format.test.ts`. The page itself is checked by hand on a phone-width screen.
