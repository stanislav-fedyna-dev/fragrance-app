/**
 * Price formatting utilities — all monetary values stored as kopiykas (integers).
 * Story 2.1, AC #6.
 */

/** Format kopiykas to display price: 285000 → "2 850 ₴" */
export function formatPrice(kopiykas: number): string {
  const uah = Math.floor(kopiykas / 100);
  // uk-UA locale uses non-breaking space as group separator — normalize to regular space
  return `${uah.toLocaleString("uk-UA").replace(/\u00a0/g, " ")} ₴`;
}

/** Format price per ml: (28500, 10) → "28.50 ₴/мл" */
export function formatPricePerMl(
  kopiykas: number,
  volumeMl: number,
): string {
  if (volumeMl <= 0) return "—";
  const pricePerMl = kopiykas / 100 / volumeMl;
  return `${pricePerMl.toFixed(2)} ₴/мл`;
}

/** Convert kopiykas to currency number: 285000 → 2850 */
export function kopiykasToCurrency(kopiykas: number): number {
  return kopiykas / 100;
}

/** Convert hryvnias to kopiykas: 3500 → 350000 (Story 3.1, AC #8) */
export function hryvniasToKopiykas(hryvnias: number): number {
  return Math.round(hryvnias * 100);
}
