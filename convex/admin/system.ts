import { ConvexError, v } from "convex/values";
import { components } from "../_generated/api";
import { mutation, query } from "../_generated/server";
import { audit, can, getViewer, PERMISSIONS, requirePermission, type Permission } from "../lib/auth";
import { getSettings } from "../lib/settings";
import { normalizeMoroccanPhone } from "../../src/lib/phone";

/** The current staff member and what they may do (drives the admin navigation). */
export const me = query({
  args: {},
  handler: async (ctx) => {
    const viewer = await getViewer(ctx);
    if (!viewer) return null;
    const permissions = (Object.keys(PERMISSIONS) as Permission[]).filter((p) => can(viewer.role, p));
    return { ...viewer, permissions };
  },
});

export const settings = query({
  args: {},
  handler: async (ctx) => {
    await requirePermission(ctx, "settings");
    return getSettings(ctx);
  },
});

export const saveSettings = mutation({
  args: {
    whatsapp: v.string(),
    phone: v.string(),
    email: v.string(),
    codEnabled: v.boolean(),
    whatsappOrderEnabled: v.boolean(),
    bankTransferEnabled: v.boolean(),
    /** Global confirmation of the delivery fees: while false, checkout charges and shows none. */
    deliveryConfirmed: v.boolean(),
    address: v.string(),
    announcement: v.object({ fr: v.string(), ar: v.string() }),
    analytics: v.object({ ga4: v.optional(v.string()), gtm: v.optional(v.string()), metaPixel: v.optional(v.string()), gscVerification: v.optional(v.string()) }),
  },
  handler: async (ctx, value) => {
    const viewer = await requirePermission(ctx, "settings");
    if (value.whatsapp && !/^212[5-7]\d{8}$/.test(value.whatsapp)) throw new ConvexError("WhatsApp : format 2126XXXXXXXX (ou vide)");
    if (value.phone && !normalizeMoroccanPhone(value.phone)) throw new ConvexError("Téléphone : numéro marocain invalide (ou vide)");
    if (value.email && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value.email)) throw new ConvexError("E-mail invalide (ou vide)");
    if (value.address.length > 200) throw new ConvexError("Adresse trop longue");
    const a = value.analytics;
    if (a.ga4 && !/^G-[A-Z0-9]{4,12}$/.test(a.ga4)) throw new ConvexError("GA4 : format G-XXXXXXX");
    if (a.gtm && !/^GTM-[A-Z0-9]{4,10}$/.test(a.gtm)) throw new ConvexError("GTM : format GTM-XXXXXX");
    if (a.metaPixel && !/^\d{8,20}$/.test(a.metaPixel)) throw new ConvexError("Meta Pixel : identifiant numérique");
    if (a.gscVerification && !/^[A-Za-z0-9_-]{10,100}$/.test(a.gscVerification)) throw new ConvexError("Search Console : jeton invalide");
    const row = await ctx.db.query("settings").withIndex("by_key", (q) => q.eq("key", "site")).first();
    if (row) await ctx.db.patch(row._id, { value, updatedAt: Date.now() });
    else await ctx.db.insert("settings", { key: "site", value, updatedAt: Date.now() });
    await audit(ctx, viewer, "settings.save", "settings", "site");
  },
});

export const users = query({
  args: { q: v.optional(v.string()) },
  handler: async (ctx, { q }) => {
    await requirePermission(ctx, "users");
    return ctx.runQuery(components.betterAuth.users.list, { q });
  },
});

export const setRole = mutation({
  args: { userId: v.string(), role: v.union(v.literal("admin"), v.literal("manager"), v.literal("editor"), v.literal("customer")) },
  handler: async (ctx, { userId, role }) => {
    const viewer = await requirePermission(ctx, "users");
    if (userId === viewer.id && role !== "admin") throw new ConvexError("Vous ne pouvez pas retirer votre propre rôle administrateur.");
    await ctx.runMutation(components.betterAuth.users.setRole, { id: userId, role });
    await audit(ctx, viewer, "user.role", "user", userId, role);
  },
});

export const auditLog = query({
  args: { entity: v.optional(v.string()) },
  handler: async (ctx, { entity }) => {
    await requirePermission(ctx, "audit");
    return entity
      ? ctx.db.query("auditLogs").withIndex("by_entity", (q) => q.eq("entity", entity)).order("desc").take(300)
      : ctx.db.query("auditLogs").withIndex("by_at").order("desc").take(300);
  },
});

export const newsletter = query({
  args: {},
  handler: async (ctx) => {
    await requirePermission(ctx, "customers");
    return ctx.db.query("newsletter").order("desc").take(5000);
  },
});
