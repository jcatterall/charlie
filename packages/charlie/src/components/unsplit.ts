/** "14h 37m" with a space that never breaks, so a length of time is never split between two lines. */
export const unsplit = (text: string) => text.replace(/(\d+h) (?=\d+m\b)/g, '$1\u00a0');
