import { describe, it, expect } from 'vitest';
import * as fc from 'fast-check';
import { toBengaliDigits, formatWeekdays } from '../../src/domain/format';

// ---------------------------------------------------------------------------
// Unit tests (examples)
// ---------------------------------------------------------------------------

describe('toBengaliDigits – examples', () => {
  it('converts all ASCII digits to Bengali digits', () => {
    expect(toBengaliDigits('1234567890')).toBe('১২৩৪৫৬৭৮৯০');
  });

  it('leaves non-digit characters unchanged', () => {
    expect(toBengaliDigits('abc')).toBe('abc');
  });

  it('handles mixed input', () => {
    expect(toBengaliDigits('Room 12, Floor 3')).toBe('Room ১২, Floor ৩');
  });

  it('returns empty string for empty input', () => {
    expect(toBengaliDigits('')).toBe('');
  });
});

describe('formatWeekdays – examples', () => {
  it('orders days Sun→Sat in English', () => {
    expect(formatWeekdays([4, 2, 0], 'en')).toBe('Sun, Tue, Thu');
  });

  it('removes duplicates', () => {
    expect(formatWeekdays([1, 1, 3], 'en')).toBe('Mon, Wed');
  });

  it('returns Bengali names for bn', () => {
    expect(formatWeekdays([5], 'bn')).toBe('শুক্র');
  });

  it('returns empty string for empty array', () => {
    expect(formatWeekdays([], 'en')).toBe('');
  });
});

// ---------------------------------------------------------------------------
// P1: toBengaliDigits changes only ASCII digits, everything else is unchanged
// ---------------------------------------------------------------------------

describe('P1 – toBengaliDigits changes only ASCII digits', () => {
  const bengaliDigits = new Set(['০', '১', '২', '৩', '৪', '৫', '৬', '৭', '৮', '৯']);
  const asciiDigits = new Set('0123456789'.split(''));

  it('replaces every ASCII digit with the corresponding Bengali digit', () => {
    fc.assert(
      fc.property(fc.fullUnicodeString(), (text) => {
        const result = toBengaliDigits(text);

        // No ASCII digits survive in the output
        for (const ch of result) {
          expect(asciiDigits.has(ch)).toBe(false);
        }

        // Every Bengali digit in the output corresponds to an ASCII digit in the input
        const inputChars = [...text];
        const resultChars = [...result];

        // The two strings have the same number of Unicode code points
        expect(resultChars.length).toBe(inputChars.length);

        // For each position, non-digit input chars are unchanged
        for (let i = 0; i < inputChars.length; i++) {
          const inputChar = inputChars[i] ?? '';
          const resultChar = resultChars[i] ?? '';
          if (!asciiDigits.has(inputChar)) {
            // Not a digit: must be untouched
            expect(resultChar).toBe(inputChar);
          } else {
            // Was an ASCII digit: must be a Bengali digit
            expect(bengaliDigits.has(resultChar)).toBe(true);
          }
        }
      }),
    );
  });
});

// ---------------------------------------------------------------------------
// P2: formatWeekdays output is always ordered Sun→Sat with no duplicates
// ---------------------------------------------------------------------------

describe('P2 – formatWeekdays output order is always Sun to Sat, no duplicates', () => {
  const validWeekday = fc.integer({ min: 0, max: 6 });

  it('output is sorted Sunday to Saturday for any input order, no duplicates (en)', () => {
    fc.assert(
      fc.property(
        fc.array(validWeekday, { minLength: 0, maxLength: 20 }),
        (days) => {
          const result = formatWeekdays(days, 'en');

          if (days.length === 0 || new Set(days.filter((d) => d >= 0 && d <= 6)).size === 0) {
            expect(result).toBe('');
            return;
          }

          const parts = result.split(', ');

          // No duplicates
          expect(new Set(parts).size).toBe(parts.length);

          // Sorted by day index (we can recover order from the English names)
          const dayOrder: Record<string, number> = {
            Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6,
          };
          const indices = parts.map((p) => dayOrder[p] ?? -1);

          for (let i = 1; i < indices.length; i++) {
            const prev = indices[i - 1] ?? -1;
            const curr = indices[i] ?? -1;
            expect(curr).toBeGreaterThan(prev);
          }

          // Contains exactly the unique valid input days
          const uniqueInputDays = [...new Set(days.filter((d) => d >= 0 && d <= 6))];
          expect(parts.length).toBe(uniqueInputDays.length);
        },
      ),
    );
  });

  it('output is sorted Sunday to Saturday for any input order, no duplicates (bn)', () => {
    fc.assert(
      fc.property(
        fc.array(validWeekday, { minLength: 0, maxLength: 20 }),
        (days) => {
          const result = formatWeekdays(days, 'bn');

          if (days.length === 0 || new Set(days.filter((d) => d >= 0 && d <= 6)).size === 0) {
            expect(result).toBe('');
            return;
          }

          const parts = result.split(', ');
          const bnDayOrder: Record<string, number> = {
            'রবি': 0, 'সোম': 1, 'মঙ্গল': 2, 'বুধ': 3, 'বৃহ': 4, 'শুক্র': 5, 'শনি': 6,
          };
          const indices = parts.map((p) => bnDayOrder[p] ?? -1);

          for (let i = 1; i < indices.length; i++) {
            const prev = indices[i - 1] ?? -1;
            const curr = indices[i] ?? -1;
            expect(curr).toBeGreaterThan(prev);
          }

          const uniqueInputDays = [...new Set(days.filter((d) => d >= 0 && d <= 6))];
          expect(parts.length).toBe(uniqueInputDays.length);
        },
      ),
    );
  });
});
