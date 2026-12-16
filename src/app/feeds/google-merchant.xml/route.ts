import { countryFee } from "@/lib/delivery";
import { genuineDiscount } from "@/lib/money";
import { absoluteUrl, SITE } from "@/lib/site";
import { getBootstrap, getProduct, getProducts } from "@/server/catalog";

const esc = (s: string) => s.replace(/[<>&'"]/g, (c) => ({ "<": "&lt;", ">": "&gt;", "&": "&amp;", "'": "&apos;", '"': "&quot;" })[c]!);

/**
 * Google Merchant Center product feed (RSS 2.0, French, MAD).
 * Shipping is sent only when the owner confirmed every delivery fee; otherwise set it in Merchant Center.
 */
export async function GET() {
  const [boot, products] = await Promise.all([getBootstrap(), getProducts()]);
  const brand = new Map(boot.brands.map((b) => [b.slug, b.name]));
  const cats = new Map(boot.categories.map((c) => [c.slug, c.name.fr]));
  const fee = countryFee(boot.settings, boot.deliveryZones);
  const items = await Promise.all(
    products.map(async (card) => {
      const p = (await getProduct(card.slug))?.product ?? card;
      const sale = genuineDiscount(p.price, p.compareAtPrice);
      return `<item>
<g:id>${esc(p.sku)}</g:id>
<g:title>${esc(p.name.fr)}</g:title>
<g:description>${esc(p.short.fr || p.description.fr)}</g:description>
<g:link>${absoluteUrl(`/fr/produit/${p.slug}`)}</g:link>
<g:image_link>${esc(absoluteUrl(p.images[0]?.src ?? ""))}</g:image_link>
${p.images.slice(1, 6).map((i) => `<g:additional_image_link>${esc(absoluteUrl(i.src))}</g:additional_image_link>`).join("\n")}
<g:availability>${p.stock > 0 ? "in_stock" : "out_of_stock"}</g:availability>
<g:price>${(sale ? p.compareAtPrice! : p.price).toFixed(2)} MAD</g:price>
${sale ? `<g:sale_price>${p.price.toFixed(2)} MAD</g:sale_price>` : ""}
<g:brand>${esc(brand.get(p.brand) ?? p.brand)}</g:brand>
${p.modelRef ? `<g:mpn>${esc(p.modelRef)}</g:mpn>` : ""}
<g:condition>new</g:condition>
<g:product_type>${esc(cats.get(p.category) ?? p.category)}</g:product_type>
${fee === null ? "" : `<g:shipping><g:country>MA</g:country><g:price>${fee.toFixed(2)} MAD</g:price></g:shipping>`}
</item>`;
    }),
  );
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:g="http://base.google.com/ns/1.0">
<channel>
<title>${SITE.name}</title>
<link>${absoluteUrl("/fr")}</link>
<description>${SITE.name} : catalogue des produits</description>
${items.join("\n")}
</channel>
</rss>`;
  return new Response(xml, { headers: { "Content-Type": "application/xml; charset=utf-8", "Cache-Control": "public, max-age=900" } });
}
