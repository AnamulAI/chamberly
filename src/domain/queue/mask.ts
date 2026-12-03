/**
 * Masks a patient name so only the first letter of each word is shown.
 * "Rahim Khan" → "R*** K***"
 * Empty strings and whitespace-only strings return an empty string.
 */
export function maskName(name: string): string {
  return name
    .split(' ')
    .filter((word) => word.length > 0)
    .map((word) => `${word[0]}***`)
    .join(' ');
}

/**
 * Returns true when the patient should be sent an "approaching" SMS.
 * Triggers when at most 3 patients are ahead and the SMS has not yet been sent.
 */
export function approaching(ahead: number, alreadySent: boolean): boolean {
  return ahead <= 3 && !alreadySent;
}
