import { describe, it, expect } from 'vitest';
import * as fc from 'fast-check';

import {
  nextToken,
  canBook,
  maskName,
  approaching,
  orderedWaiting,
  moveBefore,
  estimateEta,
} from '../../src/domain/queue';
import type { Appt, Status } from '../../src/domain/queue';

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

/** fast-check arbitrary for a valid Appt */
const apptArb = (): fc.Arbitrary<Appt> =>
  fc.record({
    id: fc.uuid(),
    token: fc.integer({ min: 1, max: 1000 }),
    order: fc.integer({ min: 1, max: 1000 }),
    status: fc.constantFrom<Status>(
      'waiting',
      'in_room',
      'done',
      'absent',
      'report_only',
    ),
    name: fc.fullUnicodeString({ minLength: 1 }),
  });

/** Build a list of waiting Appts with unique ids and unique order values */
const waitingListArb = (minLength = 2): fc.Arbitrary<Appt[]> =>
  fc
    .uniqueArray(fc.uuid(), { minLength, maxLength: 20 })
    .map((ids) =>
      ids.map((id, i) => ({
        id,
        token: i + 1,
        order: i + 1,
        status: 'waiting' as Status,
        name: `Patient ${i + 1}`,
      })),
    );

// ---------------------------------------------------------------------------
// Unit tests (examples)
// ---------------------------------------------------------------------------

describe('nextToken – examples', () => {
  it('returns 1 for an empty list', () => {
    expect(nextToken([])).toBe(1);
  });

  it('returns max+1 for a non-empty list', () => {
    expect(nextToken([1, 2, 3])).toBe(4);
    expect(nextToken([5])).toBe(6);
    expect(nextToken([3, 1, 2])).toBe(4);
  });
});

describe('canBook – examples', () => {
  it('allows booking when open and under cap', () => {
    expect(canBook(2, 10, true)).toBe(true);
  });
  it('rejects when at capacity', () => {
    expect(canBook(10, 10, true)).toBe(false);
  });
  it('rejects when over capacity', () => {
    expect(canBook(11, 10, true)).toBe(false);
  });
  it('rejects when session is closed', () => {
    expect(canBook(0, 10, false)).toBe(false);
  });
});

describe('maskName – examples', () => {
  it('masks each word to first letter + ***', () => {
    expect(maskName('Rahim Khan')).toBe('R*** K***');
  });
  it('handles single word', () => {
    expect(maskName('Alice')).toBe('A***');
  });
  it('handles empty string', () => {
    expect(maskName('')).toBe('');
  });
});

describe('approaching – examples', () => {
  it('true when ahead<=3 and not already sent', () => {
    expect(approaching(3, false)).toBe(true);
    expect(approaching(0, false)).toBe(true);
  });
  it('false when already sent', () => {
    expect(approaching(1, true)).toBe(false);
  });
  it('false when ahead>3', () => {
    expect(approaching(4, false)).toBe(false);
  });
});

describe('orderedWaiting – examples', () => {
  it('filters to waiting only and sorts by order', () => {
    const appts: Appt[] = [
      { id: 'a', token: 1, order: 2, status: 'waiting', name: 'A' },
      { id: 'b', token: 2, order: 1, status: 'in_room', name: 'B' },
      { id: 'c', token: 3, order: 3, status: 'waiting', name: 'C' },
    ];
    const result = orderedWaiting(appts);
    expect(result.map((r) => r.id)).toEqual(['a', 'c']);
  });
});

describe('moveBefore – examples', () => {
  const list: Appt[] = [
    { id: '1', token: 1, order: 1, status: 'waiting', name: 'A' },
    { id: '2', token: 2, order: 2, status: 'waiting', name: 'B' },
    { id: '3', token: 3, order: 3, status: 'waiting', name: 'C' },
  ];

  it('moves item before target', () => {
    const result = moveBefore(list, '3', '1', 'urgent');
    expect(result.map((r) => r.id)).toEqual(['3', '1', '2']);
  });

  it('throws on blank reason', () => {
    expect(() => moveBefore(list, '3', '1', '')).toThrow();
    expect(() => moveBefore(list, '3', '1', '   ')).toThrow();
  });
});

describe('estimateEta – examples', () => {
  const start = new Date('2025-01-01T09:00:00Z');

  it('adds ahead*avgMin minutes to the later of now and start', () => {
    const now = new Date('2025-01-01T09:30:00Z'); // after start
    const eta = estimateEta(now, start, 2, 15);
    // base = 09:30, + 2*15 = 30 min → 10:00
    expect(eta).toEqual(new Date('2025-01-01T10:00:00Z'));
  });

  it('uses start when now is before start', () => {
    const now = new Date('2025-01-01T08:00:00Z'); // before start
    const eta = estimateEta(now, start, 1, 20);
    // base = 09:00, + 20 min → 09:20
    expect(eta).toEqual(new Date('2025-01-01T09:20:00Z'));
  });

  it('eta is now when ahead=0 and now>=start', () => {
    const now = new Date('2025-01-01T09:30:00Z');
    expect(estimateEta(now, start, 0, 15)).toEqual(now);
  });
});

// ---------------------------------------------------------------------------
// Property-based tests P1–P7
// ---------------------------------------------------------------------------

/**
 * P1 Token uniqueness: for any sequence of bookings, all tokens in a session
 * are distinct and equal 1..n.
 *
 * **Validates: Requirements 1.1, 1.2**
 */
describe('P1 – Token uniqueness', () => {
  it('tokens are always 1..n for any booking sequence', () => {
    fc.assert(
      fc.property(
        fc.integer({ min: 0, max: 50 }),
        (n) => {
          const tokens: number[] = [];
          for (let i = 0; i < n; i++) {
            tokens.push(nextToken(tokens));
          }
          // All tokens distinct
          const unique = new Set(tokens);
          expect(unique.size).toBe(n);
          // Equal to 1..n
          for (let i = 1; i <= n; i++) {
            expect(unique.has(i)).toBe(true);
          }
        },
      ),
    );
  });
});

/**
 * P2 Move preserves others: after moveBefore, removing the moved item leaves
 * the relative order of all other items unchanged.
 *
 * **Validates: Requirements 2.3**
 */
describe('P2 – Move preserves others', () => {
  it('relative order of non-moved items is unchanged after moveBefore', () => {
    fc.assert(
      fc.property(
        waitingListArb(2),
        fc.integer({ min: 0, max: 19 }),
        fc.integer({ min: 0, max: 19 }),
        (appts, rawFrom, rawBefore) => {
          fc.pre(appts.length >= 2);
          const fromIdx = rawFrom % appts.length;
          let beforeIdx = rawBefore % appts.length;
          // Ensure we pick a different item as target
          if (beforeIdx === fromIdx) beforeIdx = (beforeIdx + 1) % appts.length;

          const movedId = appts[fromIdx]?.id;
          const beforeId = appts[beforeIdx]?.id;
          if (movedId === undefined || beforeId === undefined) return;

          const result = moveBefore(appts, movedId, beforeId, 'valid reason');

          // Relative order of items that are NOT the moved one
          const originalOthers = appts
            .filter((a) => a.id !== movedId)
            .map((a) => a.id);
          const resultOthers = result
            .filter((a) => a.id !== movedId)
            .map((a) => a.id);

          expect(resultOthers).toEqual(originalOthers);
        },
      ),
    );
  });
});

/**
 * P3 Move needs a reason: moveBefore with blank or whitespace reason throws.
 *
 * **Validates: Requirements 2.2**
 */
describe('P3 – Move needs a reason', () => {
  it('always throws for blank or whitespace-only reasons', () => {
    fc.assert(
      fc.property(
        waitingListArb(2),
        fc.stringMatching(/^\s*$/), // blank or whitespace
        (appts, blankReason) => {
          fc.pre(appts.length >= 2);
          const [a, b] = appts;
          if (a === undefined || b === undefined) return;
          expect(() => moveBefore(appts, a.id, b.id, blankReason)).toThrow();
        },
      ),
    );
  });
});

/**
 * P4 ETA monotonic: estimated times are non-decreasing along queue order and
 * never before now.
 *
 * **Validates: Requirements 5.1, 5.2**
 */
describe('P4 – ETA monotonic', () => {
  it('etas are non-decreasing and never before now', () => {
    fc.assert(
      fc.property(
        fc.date({ min: new Date('2000-01-01'), max: new Date('2100-01-01') }),
        fc.date({ min: new Date('2000-01-01'), max: new Date('2100-01-01') }),
        fc.integer({ min: 1, max: 20 }), // queue length
        fc.integer({ min: 1, max: 60 }), // avgMin
        (now, start, queueLen, avgMin) => {
          const etas = Array.from({ length: queueLen }, (_, ahead) =>
            estimateEta(now, start, ahead, avgMin),
          );

          for (const eta of etas) {
            // ETA never before now
            expect(eta.getTime()).toBeGreaterThanOrEqual(now.getTime());
          }

          // Non-decreasing
          for (let i = 1; i < etas.length; i++) {
            const curr = etas[i];
            const prev = etas[i - 1];
            if (curr === undefined || prev === undefined) continue;
            expect(curr.getTime()).toBeGreaterThanOrEqual(prev.getTime());
          }
        },
      ),
    );
  });
});

/**
 * P5 Masking never leaks: maskName(x) never contains more than one consecutive
 * letter of any word and never contains digits from the input.
 *
 * **Validates: Requirements 4.3**
 */
describe('P5 – Masking never leaks', () => {
  it('masked name has no digit and each word is first-letter + ***', () => {
    fc.assert(
      fc.property(
        // Generate names that are non-empty ASCII words separated by spaces
        fc.array(
          fc.stringMatching(/^[A-Za-z][A-Za-z0-9]{0,10}$/),
          { minLength: 1, maxLength: 5 },
        ),
        (words) => {
          const name = words.join(' ');
          const masked = maskName(name);

          // No digits in result
          expect(/\d/.test(masked)).toBe(false);

          // Each masked word is exactly: one letter followed by ***
          const maskedWords = masked.split(' ');
          for (const mw of maskedWords) {
            expect(/^[A-Za-z\u00C0-\u024F]\*\*\*$/.test(mw)).toBe(true);
          }
        },
      ),
    );
  });
});

/**
 * P6 Capacity: canBook is false whenever count >= cap.
 *
 * **Validates: Requirements 1.3**
 */
describe('P6 – Capacity', () => {
  it('canBook is false when count >= cap regardless of open', () => {
    fc.assert(
      fc.property(
        fc.integer({ min: 0, max: 1000 }),
        fc.integer({ min: 0, max: 1000 }),
        fc.boolean(),
        (cap, extra, open) => {
          const count = cap + extra; // always >= cap
          expect(canBook(count, cap, open)).toBe(false);
        },
      ),
    );
  });

  it('canBook is false when session is closed regardless of count', () => {
    fc.assert(
      fc.property(
        fc.integer({ min: 0, max: 1000 }),
        fc.integer({ min: 1, max: 1000 }),
        (count, cap) => {
          fc.pre(count < cap);
          expect(canBook(count, cap, false)).toBe(false);
        },
      ),
    );
  });
});

/**
 * P7 Approaching once: approaching is false when alreadySent is true.
 *
 * **Validates: Requirements 5.3**
 */
describe('P7 – Approaching once', () => {
  it('approaching is always false when alreadySent is true', () => {
    fc.assert(
      fc.property(fc.integer({ min: 0, max: 100 }), (ahead) => {
        expect(approaching(ahead, true)).toBe(false);
      }),
    );
  });
});

// ---------------------------------------------------------------------------
// Edge-case tests added in the fix pass
// ---------------------------------------------------------------------------

describe('moveBefore – id === beforeId', () => {
  const list: Appt[] = [
    { id: '1', token: 1, order: 1, status: 'waiting', name: 'A' },
    { id: '2', token: 2, order: 2, status: 'waiting', name: 'B' },
  ];

  it('throws when id === beforeId', () => {
    expect(() => moveBefore(list, '1', '1', 'urgent')).toThrow(
      /id === beforeId/,
    );
  });
});

describe('maskName – Unicode / outside BMP', () => {
  it('handles Bengali names correctly', () => {
    expect(maskName('রহিম উদ্দিন')).toBe('র*** উ***');
  });
});
