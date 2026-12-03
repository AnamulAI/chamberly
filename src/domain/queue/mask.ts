/**
 * Masks a patient name so only the first Unicode character of each word is shown.
 * "Rahim Khan"   → "R*** K***"
 * "রহিম উদ্দিন" → "র*** উ***"
 * Empty strings and whitespace-only strings return an empty string.
 */
export function maskName(name: string): string {
  return name
    .split(' ')
    .filter((word) => word.length > 0)
    .map((word) => `${Array.from(word)[0]}***`)
    .join(' ');
}

/**
 * Returns true when the patient should be sent an "approaching" SMS.
 * Triggers when at most 3 patients are ahead and the SMS has not yet been sent.
 */
export function approaching(ahead: number, alreadySent: boolean): boolean {
  return ahead <= 3 && !alreadySent;
}
