import { ConvexError, v } from "convex/values";
import { components } from "./_generated/api";
import { internalMutation } from "./_generated/server";

/** Grants a staff role to an existing account:  npx convex run users:promote '{"email":"…","role":"admin"}' */
export const promote = internalMutation({
  args: { email: v.string(), role: v.union(v.literal("admin"), v.literal("manager"), v.literal("editor"), v.literal("customer")) },
  handler: async (ctx, { email, role }) => {
    const user = await ctx.runQuery(components.betterAuth.users.getByEmail, { email });
    if (!user) throw new ConvexError("Aucun compte avec cet e-mail : créez-le d'abord via /connexion.");
    await ctx.runMutation(components.betterAuth.users.setRole, { id: user.id, role });
    await ctx.db.insert("auditLogs", { at: Date.now(), actorId: "cli", actorEmail: "cli", action: "role.set", entity: "user", entityId: user.id, details: role });
    return `role ${role} granted`;
  },
});
