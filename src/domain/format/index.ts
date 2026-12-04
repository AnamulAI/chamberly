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
// Time range formatter
// ---------------------------------------------------------------------------

/**
 * Converts a 24-hour "HH:MM" string to a 12-hour display string.
 * When `lang = 'bn'`, digits are replaced with Bengali digits.
 * Example: "17:00" → "5:00 PM" (en) or "৫:০০ PM" (bn)
 */
export function formatTimeRange(
  start: string,
  end: string,
  lang: 'bn' | 'en',
): string {
  function to12h(hhmm: string): string {
    const [hStr, mStr] = hhmm.split(':');
    const h = parseInt(hStr ?? '0', 10);
    const m = mStr ?? '00';
    const period = h < 12 ? 'AM' : 'PM';
    const h12 = h % 12 === 0 ? 12 : h % 12;
    const result = `${h12}:${m} ${period}`;
    return lang === 'bn' ? toBengaliDigits(result) : result;
  }
  return `${to12h(start)} – ${to12h(end)}`;
}
