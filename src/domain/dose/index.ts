/**
 * Dose shorthand parser and Bengali text generator.
 *
 * Rules (from design spec):
 * - Input: three slots joined by "+", each slot is a whole number 0–9 or "1/2".
 *   Spaces around "+" and around "/" are ignored.
 * - Slot labels: morning "সকালে", noon "দুপুরে", night "রাতে".
 * - Slots with value 0 are omitted.
 * - Quantity: whole n → "nটি" (Bengali digits); "1/2" → "আধাটি".
 * - Timing: before "খাবারের আগে", after "খাবারের পরে", any → omitted.
 * - Duration: "N দিন" (Bengali digits).
 * - If input does not match, returns { ok: false } — never guesses.
 *
 * No React or Supabase imports. Pure functions only.
 */

import { toBengaliDigits } from '../format';

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

/** A slot value: either a non-negative integer or the fraction 1/2. */
export type Fraction = number | '1/2';

export type ParseResult =
  | { ok: true; slots: [Fraction, Fraction, Fraction] }
  | { ok: false };

export type DoseTextResult =
  | { ok: true; text: string }
  | { ok: false; original: string };

export type MealTiming = 'before' | 'after' | 'any';

// ---------------------------------------------------------------------------
// parseDose
// ---------------------------------------------------------------------------

/** Accepted whole-number values: 0–9. */
const WHOLE_RE = /^[0-9]$/;
/** Accepted fraction. */
const HALF = '1/2';

/**
 * Normalises and parses a slot token.
 * Accepts: "0"–"9" or "1/2" (spaces around "/" are stripped).
 */
function parseSlot(raw: string): Fraction | null {
  const s = raw.replace(/\s+/g, '');
  if (s === HALF) return '1/2';
  if (WHOLE_RE.test(s)) return parseInt(s, 10);
  return null;
}

/**
 * Returns `{ ok: true, slots }` for a well-formed three-slot shorthand.
 * Returns `{ ok: false }` for anything else — including all-zero inputs
 * (all-zero is structurally valid but doseText rejects it).
 */
export function parseDose(input: string): ParseResult {
  // Split on "+", allowing optional whitespace
  const parts = input.split('+').map((p) => p.trim());
  if (parts.length !== 3) return { ok: false };

  const slots: Fraction[] = [];
  for (const part of parts) {
    const val = parseSlot(part);
    if (val === null) return { ok: false };
    slots.push(val);
  }

  return { ok: true, slots: slots as [Fraction, Fraction, Fraction] };
}

// ---------------------------------------------------------------------------
// doseText
// ---------------------------------------------------------------------------

const SLOT_LABELS: [string, string, string] = ['সকালে', 'দুপুরে', 'রাতে'];

const TIMING_LABELS: Record<MealTiming, string | null> = {
  before: 'খাবারের আগে',
  after: 'খাবারের পরে',
  any: null,
};

function slotQuantityText(val: Fraction): string {
  if (val === '1/2') return 'আধাটি';
  return `${toBengaliDigits(String(val))}টি`;
}

/**
 * Returns `{ ok: true, text }` or `{ ok: false, original }`.
 *
 * Rules:
 * - All-zero slots → not ok.
 * - Timing "any" → no timing phrase.
 * - Duration N days → Bengali digits.
 * - Each non-zero slot appears exactly once.
 */
export function doseText(
  input: string,
  timing: MealTiming,
  days: number,
): DoseTextResult {
  const parsed = parseDose(input);
  if (!parsed.ok) return { ok: false, original: input };

  // Duration must be a whole number of days between 1 and 365; never guess.
  if (!Number.isInteger(days) || days < 1 || days > 365) {
    return { ok: false, original: input };
  }

  const { slots } = parsed;

  // All-zero is structurally valid to parse but semantically invalid
  const allZero = slots.every((s) => s === 0);
  if (allZero) return { ok: false, original: input };

  // Build slot phrases for non-zero slots
  const phrases: string[] = [];
  for (let i = 0; i < 3; i++) {
    const val = slots[i] as Fraction;
    if (val === 0) continue;
    phrases.push(`${SLOT_LABELS[i]} ${slotQuantityText(val)}`);
  }

  let text = phrases.join(', ');

  // Timing phrase
  const timingLabel = TIMING_LABELS[timing];
  if (timingLabel) {
    text += ` · ${timingLabel}`;
  }

  // Duration
  text += ` · ${toBengaliDigits(String(days))} দিন`;

  return { ok: true, text };
}
