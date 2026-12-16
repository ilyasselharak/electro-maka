import { readdirSync, readFileSync } from "node:fs";
import { afterEach, describe, expect, it, vi } from "vitest";
import { priceLines } from "../../convex/lib/pricing";
import { productInput } from "../../convex/lib/productSchema";
import { isMediaUrl, isSitePath, redirectLoops } from "../../convex/lib/urls";

afterEach(() => vi.unstubAllEnvs());

describe("addresses typed in Admin", () => {
  it("accepts only paths of this site", () => {
    expect(isSitePath("/produit/four?x=1")).toBe(true);
    for (const bad of ["//evil.example", "/\\evil.example", "https://evil.example", "javascript:alert(1)", "", "/a b"]) expect(isSitePath(bad), bad).toBe(false);
  });

  it("accepts media of the site and of its own storage only", () => {
    vi.stubEnv("CONVEX_CLOUD_URL", "https://maka-1.convex.cloud");
    expect(isMediaUrl("/images/a.webp")).toBe(true);
    expect(isMediaUrl("https://maka-1.convex.cloud/api/storage/abc")).toBe(true);
    for (const bad of ["https://other-2.convex.cloud/api/storage/abc", "https://maka-1.convex.cloud.evil.example/api/storage/a", "//evil.example/a.png", "data:text/html,x"]) expect(isMediaUrl(bad), bad).toBe(false);
  });

  it("finds redirect loops", () => {
    expect(redirectLoops("/a", "/a", [])).toBe(true);
    expect(redirectLoops("/a", "/b", [{ from: "/b", to: "/c" }, { from: "/c", to: "/a?x=1" }])).toBe(true);
    expect(redirectLoops("/a", "/b", [{ from: "/b", to: "/c" }])).toBe(false);
  });
});

describe("orders", () => {
  const product = { _id: "p1", sku: "SKU1", status: "active", price: 100 };
  const ctx = {
    db: {
      normalizeId: () => "p1",
      get: async () => product,
      query: (table: string) => ({ withIndex: () => ({ first: async () => (table === "inventory" ? { stock: 500 } : null) }) }),
    },
  } as unknown as Parameters<typeof priceLines>[0];
  const line = (qty: number) => ({ productId: "p1", sku: "SKU1", qty });

  it("limits an article to 10 even when its line is repeated", async () => {
    await expect(priceLines(ctx, [line(5), line(5)])).resolves.toHaveLength(2);
    await expect(priceLines(ctx, [line(10), line(1)])).rejects.toThrow("Quantité invalide");
  });

  it("refuses negative, fractional and non-numeric quantities", async () => {
    for (const q of [-1, 0, 1.5, 11, NaN, Infinity]) await expect(priceLines(ctx, [line(q)]), String(q)).rejects.toThrow("Quantité invalide");
  });

  it("refuses a variant price below zero", () => {
    const t = { fr: "Four", ar: "فرن" };
    const p = { slug: "four-test", sku: "SKU1", modelRef: "", brand: "b", category: "c", name: t, short: t, description: t, price: 100, stock: 1, status: "draft", warrantyMonths: 0, specs: [], images: [], faq: [] };
    const variant = (priceDelta: number) => [{ sku: "SKU1-N", finish: "inox", label: t, priceDelta, stock: 1 }];
    expect(productInput.safeParse({ ...p, variants: variant(-100) }).success).toBe(true);
    expect(productInput.safeParse({ ...p, variants: variant(-101) }).success).toBe(false);
  });
});

describe("configuration", () => {
  it("asks for a permission first in every admin function", () => {
    const dir = "convex/admin/";
    let count = 0;
    for (const file of readdirSync(dir)) {
      for (const [, name, body] of readFileSync(dir + file, "utf8").matchAll(/export const (\w+) = (?:query|mutation|action)\(\{([\s\S]*?)\n\}\);/g)) {
        count++;
        if (file === "system.ts" && name === "me") continue;
        expect(body.slice(body.indexOf("=> {")), `${file} ${name}`).toMatch(/^=> \{\s+(?:const viewer = )?await requirePermission\(ctx, "/);
      }
    }
    expect(count).toBeGreaterThan(40);
  });

  it("keeps sign-in attempts in the database", () => {
    const auth = readFileSync("convex/betterAuth/auth.ts", "utf8");
    expect(auth).toContain('storage: "database"');
    expect(auth).toContain("countSignIn");
  });

  it("sends a Content-Security-Policy without eval in production, and allows only its own storage for photos", async () => {
    vi.stubEnv("NODE_ENV", "production");
    vi.stubEnv("NEXT_PUBLIC_CONVEX_URL", "https://maka-1.convex.cloud");
    vi.stubEnv("NEXT_PUBLIC_SITE_URL", "https://shop.example");
    vi.resetModules();
    const config = (await import("../../next.config")).default;
    const all = (await config.headers!()).find((h) => h.source === "/:path*")!.headers;
    const csp = all.find((h) => h.key === "Content-Security-Policy")!.value;
    for (const part of ["default-src 'self'", "frame-ancestors 'self'", "object-src 'none'", "base-uri 'self'", "wss://maka-1.convex.cloud", "upgrade-insecure-requests"]) expect(csp).toContain(part);
    expect(csp).not.toContain("unsafe-eval");
    expect(config.images!.remotePatterns!.map(String)).toEqual(["https://maka-1.convex.cloud/api/storage/**"]);
  });
});
