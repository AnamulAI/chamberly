/**
 * Pure formatting helpers for time, weekdays and Bengali digit conversion.
 * No React or Supabase imports.
 */

// ---------------------------------------------------------------------------
// Bengali digit map
// ---------------------------------------------------------------------------

const BN_DIGITS: Record<string, string> = {
  '0': '০', '1': '১', '2': '২', '3': '৩', '4': '৪',
  '5': '৫', '6': '৬', '7': '৭', '8': '৮', '9': '৯',
};

/**
 * Replaces every ASCII digit (0–9) with its Bengali counterpart.
 * All other characters are left unchanged.
 */
export function toBengaliDigits(text: string): string {
  return text.replace(/[0-9]/g, (d) => BN_DIGITS[d] ?? d);
}

// ---------------------------------------------------------------------------
// Weekday formatter
// ---------------------------------------------------------------------------

const WEEKDAY_EN: Record<number, string> = {
  0: 'Sun', 1: 'Mon', 2: 'Tue', 3: 'Wed', 4: 'Thu', 5: 'Fri', 6: 'Sat',
};

const WEEKDAY_BN: Record<number, string> = {
  0: 'রবি', 1: 'সোম', 2: 'মঙ্গল', 3: 'বুধ', 4: 'বৃহ', 5: 'শুক্র', 6: 'শনি',
};

/**
 * Returns a formatted, comma-separated weekday string.
 * - Order is always Sunday (0) → Saturday (6), regardless of input order.
 * - Duplicates are removed.
 * - `lang = 'en'`: "Sun, Tue, Thu"
 * - `lang = 'bn'`: Bengali short names
 */
export function formatWeekdays(weekdays: number[], lang: 'bn' | 'en'): string {
  const unique = [...new Set(weekdays)].filter((d) => d >= 0 && d <= 6);
  unique.sort((a, b) => a - b);
  const map = lang === 'bn' ? WEEKDAY_BN : WEEKDAY_EN;
  return unique.map((d) => map[d] ?? '').join(', ');
}

// ---------------------------------------------------------------------------
// Bengali time-of-day period words
// ---------------------------------------------------------------------------

/**
 * Returns the Bengali period word for a 24-hour hour value.
 *
 * ভোর  4–5  (04:00–05:59)
 * সকাল 6–11 (06:00–11:59)
 * দুপুর 12–14 (12:00–14:59)
 * বিকেল 15–16 (15:00–16:59)
 * সন্ধ্যা 17–18 (17:00–18:59)
 * রাত  19–3  (19:00–03:59)
 */
export function bengaliPeriod(hour: number): string {
  const h = ((hour % 24) + 24) % 24;
  if (h >= 4 && h <= 5) return 'ভোর';
  if (h >= 6 && h <= 11) return 'সকাল';
  if (h >= 12 && h <= 14) return 'দুপুর';
  if (h >= 15 && h <= 16) return 'বিকেল';
  if (h >= 17 && h <= 18) return 'সন্ধ্যা';
  return 'রাত';
}

// ---------------------------------------------------------------------------
// Time range formatter
// ---------------------------------------------------------------------------

/**
 * Formats a single "HH:MM" 24-hour time token.
 *
 * English: "5:00 PM"
 * Bengali: "সন্ধ্যা ৫:০০"  (period word + Bengali digits, no AM/PM)
 */
function formatSingleTime(hhmm: string, lang: 'bn' | 'en'): string {
  const [hStr, mStr] = hhmm.split(':');
  const h = parseInt(hStr ?? '0', 10);
  const m = mStr ?? '00';

  if (lang === 'bn') {
    const period = bengaliPeriod(h);
    const h12 = h % 12 === 0 ? 12 : h % 12;
    return `${period} ${toBengaliDigits(String(h12))}:${toBengaliDigits(m)}`;
  }

  // English 12-hour
  const period = h < 12 ? 'AM' : 'PM';
  const h12 = h % 12 === 0 ? 12 : h % 12;
  return `${h12}:${m} ${period}`;
}

/**
 * Converts a 24-hour "HH:MM" range to a display string.
 *
 * English: "5:00 PM – 9:00 PM"
 * Bengali: "সন্ধ্যা ৫:০০ – রাত ৯:০০"
 */
export function formatTimeRange(
  start: string,
  end: string,
  lang: 'bn' | 'en',
): string {
  return `${formatSingleTime(start, lang)} – ${formatSingleTime(end, lang)}`;
}
