import type { NextRequest } from "next/server";
import { getProduct, getProducts } from "@/server/catalog";

/** Full products by slug (wishlist, comparison). Max 100 slugs. */
export async function GET(req: NextRequest) {
  const slugs = (req.nextUrl.searchParams.get("slugs") ?? "").split(",").map((s) => s.trim()).filter((s) => /^[a-z0-9-]{1,140}$/.test(s)).slice(0, 100);
  // Only slugs of the cached catalogue: invented ones would each cost a database call and a cache entry.
  const known = new Set((await getProducts()).map((p) => p.slug));
  const data = await Promise.all(slugs.filter((s) => known.has(s)).map((s) => getProduct(s)));
  return Response.json(data.filter(Boolean).map((d) => d!.product));
}
