/** "Rs. 1,500" -> 1500. Throws on unexpected format so a UI change fails loudly. */
export function parsePrice(text: string): number {
  const match = text.replace(/,/g, '').match(/Rs\.\s*(\d+)/);
  if (!match) throw new Error(`Unexpected price format: "${text}"`);
  return Number(match[1]);
}

/** 1500 -> "Rs. 1500" (the site does not use thousand separators). */
export function formatPrice(amount: number): string {
  return `Rs. ${amount}`;
}
