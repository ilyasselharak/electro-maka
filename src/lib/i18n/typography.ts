/** French puts a space before : ; ? ! » % and after «. Made non-breaking so a line never starts with a colon. */
export const keepPunctuation = (s: string) => s.replace(/ (?=[:;?!»%])/g, " ").replace(/« /g, "« ");

/** Same, applied to every string of a nested object (dictionary, machine texts). */
export function keepPunctuationIn<T>(value: T): T {
  if (typeof value === "string") return keepPunctuation(value) as T;
  if (Array.isArray(value)) return value.map(keepPunctuationIn) as T;
  if (value && typeof value === "object") return Object.fromEntries(Object.entries(value).map(([k, v]) => [k, keepPunctuationIn(v)])) as T;
  return value;
}
