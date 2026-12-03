/**
 * Returns the next token number for a session.
 * Token starts at 1 and increments by 1 above the current max.
 */
export function nextToken(existingTokens: number[]): number {
  if (existingTokens.length === 0) return 1;
  return Math.max(...existingTokens) + 1;
}

/**
 * Returns true when a new booking is allowed.
 * Requires the session to be open AND under capacity.
 */
export function canBook(count: number, cap: number, open: boolean): boolean {
  if (!open) return false;
  if (count >= cap) return false;
  return true;
}
