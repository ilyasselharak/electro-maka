import { dir, localePath, type L10n, type Locale } from "./i18n/config";
import { getDictionary } from "./i18n/dictionaries";

/**
 * Server HTML of the 404 page that Proxy answers for unknown category / brand / guide / product
 * slugs.
 *
 * Why a self-contained document instead of rendering `[lang]/not-found.tsx`:
 * - a thrown `notFound()` under Cache Components gives the 404 status, but its server HTML is the
 *   bare error shell (`<html id="__next_error__">`: no <title>, no lang/dir, empty body; the
 *   message is drawn only by client JS), see app-render "recovery shell";
 * - a normal page rewritten with status 404 loses the status: the prerendered entry's 200 wins,
 *   and a request-time page streams its 200 shell before the status can change
 *   (docs: app/api-reference/file-conventions/loading.md, "Status codes").
 * A Response built in Proxy keeps both: 404 before anything renders, and real HTML with
 * <html lang dir>, <title>, one robots noindex, an <h1> and links back into the store.
 */

export type CategoryLink = { slug: string; name: L10n };

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c] as string);

const CSS = `*{box-sizing:border-box}body{margin:0;min-height:100vh;display:grid;place-items:center;background:#F2F5FA;color:#0B1636;font:16px/1.6 system-ui,-apple-system,"Segoe UI",Roboto,"Noto Sans Arabic",Tahoma,sans-serif}main{max-width:46rem;padding:3rem 1.5rem}.brand{display:inline-block;padding:.5rem 1rem;border-radius:8px;background:#1B3FAE;color:#fff;font-weight:700;text-decoration:none;box-shadow:inset 0 0 0 3px #1B3FAE,inset 0 0 0 4.5px #fff}.code{margin:2.5rem 0 0;font-weight:700;color:#1B3FAE}h1{margin:.25rem 0 0;font-size:2.25rem;font-weight:700;line-height:1.15}p{color:#465171}nav{display:flex;flex-wrap:wrap;gap:.75rem;margin-top:2rem}nav a{padding:.75rem 1.25rem;border-radius:8px;border:1.5px solid #1B3FAE;color:#1B3FAE;font-weight:600;text-decoration:none}nav a:first-child{background:#1B3FAE;color:#fff}h2{margin:3rem 0 0;font-size:1rem}ul{list-style:none;display:flex;flex-wrap:wrap;gap:.5rem 1.25rem;margin:1rem 0 0;padding:0}ul a{color:#465171}.note{margin-top:2.5rem;font-size:.875rem}`;

const NOTE: Record<Locale, string> = {
  fr: "Livraison au Maroc, paiement à la réception.",
  ar: "التوصيل في المغرب والدفع عند الاستلام.",
};

export function notFoundHtml(locale: Locale, categories: readonly CategoryLink[] = []): string {
  const d = getDictionary(locale);
  const href = (p: string) => esc(localePath(locale, p));
  const links = [
    ["/", d.nav.home],
    ["/boutique", d.nav.shop],
    ["/marques", d.nav.brands],
    ["/guides", d.nav.guides],
  ]
    .map(([p, label]) => `<a href="${href(p)}">${esc(label)}</a>`)
    .join("");
  const cats = categories.length
    ? `<h2>${esc(d.nav.categories)}</h2><ul>${categories.map((c) => `<li><a href="${href(`/categorie/${c.slug}`)}">${esc(c.name[locale] || c.name.fr)}</a></li>`).join("")}</ul>`
    : "";
  return `<!DOCTYPE html><html lang="${locale}" dir="${dir(locale)}"><head><meta charset="utf-8"/><meta name="viewport" content="width=device-width, initial-scale=1"/><title>${esc(d.common.notFound)} · Electro Maka</title><meta name="robots" content="noindex"/><meta name="theme-color" content="#1B3FAE"/><link rel="icon" href="/icon.svg"/><style>${CSS}</style></head><body><main><a class="brand" href="${href("/")}">Electro Maka</a><p class="code">404</p><h1>${esc(d.common.notFound)}</h1><p>${esc(d.common.notFoundText)}</p><nav aria-label="${esc(d.nav.shop)}">${links}</nav>${cats}<p class="note">${esc(NOTE[locale])}</p></main></body></html>`;
}
