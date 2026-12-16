import { keepPunctuation } from "@/lib/i18n/typography";

/** Markdown-lite used by guides, categories and products: blank-line paragraphs, "## " headings, "- " lists. */
export function RichText({ text, as: Heading = "h2" }: { text: string; as?: "h2" | "h3" }) {
  return keepPunctuation(text)
    .split(/\n{2,}/)
    .filter(Boolean)
    .map((b, i) => {
      if (b.startsWith("## ")) return <Heading key={i}>{b.slice(3)}</Heading>;
      const lines = b.split("\n");
      if (lines.every((l) => l.startsWith("- ")))
        return (
          <ul key={i}>
            {lines.map((l) => (
              <li key={l}>{l.slice(2)}</li>
            ))}
          </ul>
        );
      return <p key={i}>{b}</p>;
    });
}
