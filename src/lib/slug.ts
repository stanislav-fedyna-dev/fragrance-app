/**
 * Slug generation utility for fragrances.
 * Story 2.1, AC #3: slug = {brand}-{name}-{concentration}, lowercase kebab-case, immutable.
 */

/** Ukrainian → Latin transliteration map (KMU 2010 standard, simplified). */
const UA_TO_LATIN: Record<string, string> = {
  а: "a",
  б: "b",
  в: "v",
  г: "h",
  ґ: "g",
  д: "d",
  е: "e",
  є: "ye",
  ж: "zh",
  з: "z",
  и: "y",
  і: "i",
  ї: "yi",
  й: "j",
  к: "k",
  л: "l",
  м: "m",
  н: "n",
  о: "o",
  п: "p",
  р: "r",
  с: "s",
  т: "t",
  у: "u",
  ф: "f",
  х: "kh",
  ц: "ts",
  ч: "ch",
  ш: "sh",
  щ: "shch",
  ь: "",
  ю: "yu",
  я: "ya",
};

/**
 * Generate an immutable fragrance slug: `{brand}-{name}-{concentration}`.
 *
 * Transliterates Ukrainian → Latin, strips accents, lowercases, replaces
 * non-alphanumeric runs with hyphens.
 */
export function generateFragranceSlug(
  brand: string,
  name: string,
  concentration: string,
): string {
  const raw = `${brand} ${name} ${concentration}`;
  return (
    raw
      .toLowerCase()
      // Transliterate Ukrainian characters
      .split("")
      .map((char) => UA_TO_LATIN[char] ?? char)
      .join("")
      // Strip diacritics (è→e, é→e, etc.)
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      // Replace non-alphanumeric with hyphens
      .replace(/[^a-z0-9]+/g, "-")
      // Trim leading/trailing hyphens
      .replace(/^-+|-+$/g, "")
      // Collapse consecutive hyphens
      .replace(/-{2,}/g, "-")
  );
}
