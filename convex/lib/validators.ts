import { v } from "convex/values";

export const vL10n = v.object({ fr: v.string(), ar: v.string() });

export const vCard = v.object({
  name: vL10n,
  short: vL10n,
  images: v.array(v.object({ src: v.string(), alt: vL10n, width: v.number(), height: v.number() })),
  stock: v.number(),
  finishes: v.array(v.string()),
});
