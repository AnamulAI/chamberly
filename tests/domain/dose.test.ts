/**
 * Tests for src/domain/dose/index.ts
 *
 * Fixed examples and property-based tests P1–P4 (fast-check).
 */

import { describe, it, expect } from 'vitest';
import * as fc from 'fast-check';
import { parseDose, doseText } from '../../src/domain/dose';
import type { MealTiming } from '../../src/domain/dose';

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

/** Arbitraries for valid individual slots */
const wholeSlotArb = fc.integer({ min: 0, max: 9 }).map(String);
const halfSlotArb = fc.constant('1/2');
const validSlotArb = fc.oneof(wholeSlotArb, halfSlotArb);

/** Build a valid three-slot shorthand string */
const validShorthandArb = fc
  .tuple(validSlotArb, validSlotArb, validSlotArb)
  .map(([a, b, c]) => `${a}+${b}+${c}`);

/** Arbitraries for the remaining doseText parameters */
const timingArb = fc.constantFrom<MealTiming>('before', 'after', 'any');
const daysArb = fc.integer({ min: 1, max: 365 });

// ---------------------------------------------------------------------------
// Fixed examples
// ---------------------------------------------------------------------------

describe('parseDose – fixed examples', () => {
  it('parses "1+0+1" correctly', () => {
    const r = parseDose('1+0+1');
    expect(r.ok).toBe(true);
    if (r.ok) expect(r.slots).toEqual([1, 0, 1]);
  });

  it('parses "1+1+1" correctly', () => {
    const r = parseDose('1+1+1');
    expect(r.ok).toBe(true);
    if (r.ok) expect(r.slots).toEqual([1, 1, 1]);
  });

  it('parses "0+0+1" correctly', () => {
    const r = parseDose('0+0+1');
    expect(r.ok).toBe(true);
    if (r.ok) expect(r.slots).toEqual([0, 0, 1]);
  });

  it('parses "1/2+0+1/2" correctly', () => {
    const r = parseDose('1/2+0+1/2');
    expect(r.ok).toBe(true);
    if (r.ok) expect(r.slots).toEqual(['1/2', 0, '1/2']);
  });

  it('rejects "abc"', () => {
    expect(parseDose('abc').ok).toBe(false);
  });

  it('rejects an empty string', () => {
    expect(parseDose('').ok).toBe(false);
  });

  it('rejects "1+1" (only two slots)', () => {
    expect(parseDose('1+1').ok).toBe(false);
  });

  it('rejects "1+1+1+1" (four slots)', () => {
    expect(parseDose('1+1+1+1').ok).toBe(false);
  });

  it('rejects "10+0+1" (number > 9)', () => {
    expect(parseDose('10+0+1').ok).toBe(false);
  });
});

describe('doseText – fixed examples', () => {
  it('"1+0+1" after 7 days → সকালে ১টি, রাতে ১টি · খাবারের পরে · ৭ দিন', () => {
    const r = doseText('1+0+1', 'after', 7);
    expect(r.ok).toBe(true);
    if (r.ok) expect(r.text).toBe('সকালে ১টি, রাতে ১টি · খাবারের পরে · ৭ দিন');
  });

  it('"1/2+0+1/2" before 5 days → সকালে আধাটি, রাতে আধাটি · খাবারের আগে · ৫ দিন', () => {
    const r = doseText('1/2+0+1/2', 'before', 5);
    expect(r.ok).toBe(true);
    if (r.ok) expect(r.text).toBe('সকালে আধাটি, রাতে আধাটি · খাবারের আগে · ৫ দিন');
  });

  it('"1+1+1" any 10 days → no timing phrase', () => {
    const r = doseText('1+1+1', 'any', 10);
    expect(r.ok).toBe(true);
    if (r.ok) {
      expect(r.text).toContain('সকালে ১টি');
      expect(r.text).toContain('দুপুরে ১টি');
      expect(r.text).toContain('রাতে ১টি');
      expect(r.text).not.toContain('খাবার');
    }
  });

  it('"abc" → not ok, original preserved', () => {
    const r = doseText('abc', 'after', 7);
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.original).toBe('abc');
  });

  it('"0+0+0" → not ok', () => {
    expect(doseText('0+0+0', 'any', 7).ok).toBe(false);
  });
});

// ---------------------------------------------------------------------------
// P1: parseDose never returns ok for input outside the accepted pattern
// ---------------------------------------------------------------------------

describe('P1 – parseDose rejects invalid input', () => {
  it('never returns ok for strings with clearly invalid content', () => {
    fc.assert(
      fc.property(
        // Generate strings that are unlikely to match the pattern:
        // at least one non-digit, non-slash, non-plus character
        fc.stringMatching(/[^0-9/+\s]/),
        (badInput) => {
          // These can't possibly be valid because they contain forbidden chars
          const result = parseDose(badInput);
          expect(result.ok).toBe(false);
        },
      ),
    );
  });

  it('never returns ok for inputs with wrong slot count (not exactly 3)', () => {
    fc.assert(
      fc.property(
        // 0, 1, 2, or 4+ "+" chars → wrong slot count
        fc.oneof(
          fc.constant(''), // zero plus → 1 slot
          fc.tuple(validSlotArb).map(([a]) => a), // 1 slot
          fc.tuple(validSlotArb, validSlotArb).map(([a, b]) => `${a}+${b}`), // 2 slots
          fc
            .tuple(validSlotArb, validSlotArb, validSlotArb, validSlotArb)
            .map(([a, b, c, d]) => `${a}+${b}+${c}+${d}`), // 4 slots
        ),
        (input) => {
          expect(parseDose(input).ok).toBe(false);
        },
      ),
    );
  });
});

// ---------------------------------------------------------------------------
// P2: For every accepted input, doseText is ok and each non-zero slot appears
//     exactly once in the output text
// ---------------------------------------------------------------------------

describe('P2 – doseText covers each non-zero slot exactly once', () => {
  it('every non-zero slot label appears exactly once', () => {
    const LABELS = ['সকালে', 'দুপুরে', 'রাতে'] as const;

    fc.assert(
      fc.property(
        validShorthandArb,
        timingArb,
        daysArb,
        (shorthand, timing, days) => {
          const parsed = parseDose(shorthand);
          if (!parsed.ok) return; // skip structurally invalid (shouldn't happen with our arb)

          const allZero = parsed.slots.every((s) => s === 0);
          if (allZero) {
            // All-zero is not ok — doseText should return not-ok
            expect(doseText(shorthand, timing, days).ok).toBe(false);
            return;
          }

          const r = doseText(shorthand, timing, days);
          expect(r.ok).toBe(true);
          if (!r.ok) return;

          // Each non-zero slot's label appears exactly once
          for (let i = 0; i < 3; i++) {
            const label = LABELS[i] as string;
            const val = parsed.slots[i];
            const count = (r.text.split(label)).length - 1;
            if (val === 0) {
              expect(count).toBe(0);
            } else {
              expect(count).toBe(1);
            }
          }
        },
      ),
    );
  });
});

// ---------------------------------------------------------------------------
// P3: For every accepted input, doseText output contains no ASCII digits
// ---------------------------------------------------------------------------

describe('P3 – doseText output contains no ASCII digits', () => {
  it('no ASCII digit 0–9 appears in ok output', () => {
    fc.assert(
      fc.property(
        validShorthandArb,
        timingArb,
        daysArb,
        (shorthand, timing, days) => {
          const r = doseText(shorthand, timing, days);
          if (!r.ok) return; // all-zero case — skip
          expect(/[0-9]/.test(r.text)).toBe(false);
        },
      ),
    );
  });
});

// ---------------------------------------------------------------------------
// P4: For input with all slots zero, or an empty string, doseText is not ok
// ---------------------------------------------------------------------------

describe('P4 – doseText is not ok for all-zero or empty input', () => {
  it('all-zero shorthand → not ok', () => {
    fc.assert(
      fc.property(
        timingArb,
        daysArb,
        (timing, days) => {
          expect(doseText('0+0+0', timing, days).ok).toBe(false);
        },
      ),
    );
  });

  it('empty string → not ok', () => {
    fc.assert(
      fc.property(
        timingArb,
        daysArb,
        (timing, days) => {
          expect(doseText('', timing, days).ok).toBe(false);
        },
      ),
    );
  });
});

describe('doseText duration guard', () => {
  it('rejects a missing, zero, negative or fractional duration instead of guessing', () => {
    for (const days of [0, -3, 2.5, Number.NaN, 400]) {
      expect(doseText('1+0+1', 'after', days).ok).toBe(false);
    }
  });
});
