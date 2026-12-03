/**
 * Estimates when a patient will be seen.
 *
 * Base time is the later of `now` and `start`.
 * Returns base + ahead × avgMin minutes.
 *
 * Because `ahead` is the count of patients before this one, the result is
 * always >= base, satisfying the monotonicity constraint: a patient at
 * position k+1 will get a larger `ahead` value than the patient at position k.
 */
export function estimateEta(
  now: Date,
  start: Date,
  ahead: number,
  avgMin: number,
): Date {
  const base = now >= start ? now : start;
  return new Date(base.getTime() + ahead * avgMin * 60_000);
}
