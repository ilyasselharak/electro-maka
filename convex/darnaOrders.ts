import { type PaginationResult, paginationOptsValidator } from "convex/server";
import { v } from "convex/values";
import { internal } from "./_generated/api";
import type { Doc, Id } from "./_generated/dataModel";
import { internalAction, internalQuery } from "./_generated/server";

/** Copies every new order to the Electro Darna admin. The shop works the same without it. */

const MINUTE = 60_000;
/** Waits before each new try when Electro Darna does not answer. */
const RETRY_DELAYS = [MINUTE, 5 * MINUTE, 30 * MINUTE, 120 * MINUTE, 720 * MINUTE, 1440 * MINUTE];

type OrderFields = Pick<Doc<"orders">, "number" | "createdAt" | "customer" | "items" | "subtotal" | "discount" | "deliveryFee" | "total" | "paymentMethod" | "deliveryPending">;

/** Request body expected by Electro Darna. Amounts are already in MAD. */
export function toDarnaOrder(o: OrderFields) {
  const { name, phone, city, address, notes } = o.customer;
  // Electro Darna has no field for it: without this line the fee would read as free delivery.
  const note = [notes, o.deliveryPending && "Frais de livraison à confirmer avec le client."].filter(Boolean).join("\n");
  return {
    number: o.number,
    createdAt: o.createdAt,
    customer: { name, phone, city, address, ...(note ? { note } : {}) },
    items: o.items.map((i) => ({ name: i.name, sku: i.sku, quantity: i.qty, unitPrice: i.unitPrice, lineTotal: i.unitPrice * i.qty })),
    subtotal: o.subtotal,
    discount: o.discount,
    deliveryFee: o.deliveryFee,
    total: o.total,
    paymentMethod: o.paymentMethod,
  };
}

export const read = internalQuery({
  args: { orderId: v.id("orders") },
  handler: async (ctx, { orderId }) => {
    const o = await ctx.db.get(orderId);
    return o ? toDarnaOrder(o) : null;
  },
});

export const send = internalAction({
  args: { orderId: v.id("orders"), attempt: v.optional(v.number()) },
  handler: async (ctx, { orderId, attempt = 0 }): Promise<void> => {
    const url = process.env.ELECTRODARNA_ORDERS_URL;
    const key = process.env.ELECTRODARNA_ORDERS_KEY;
    if (!url || !key) {
      console.log("Electro Darna: ELECTRODARNA_ORDERS_URL or ELECTRODARNA_ORDERS_KEY is not set, order not sent");
      return;
    }
    const order = await ctx.runQuery(internal.darnaOrders.read, { orderId });
    if (!order) return;

    let problem: string;
    try {
      const res = await fetch(url, {
        method: "POST",
        headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
        body: JSON.stringify(order),
        signal: AbortSignal.timeout(15_000),
      });
      if (res.ok) return;
      if (res.status === 400) {
        console.error(`Electro Darna refused order ${order.number}: ${(await res.text()).slice(0, 300)}`);
        return;
      }
      problem = `HTTP ${res.status}`;
    } catch (e) {
      problem = e instanceof Error ? e.name : "network error";
    }

    if (attempt < RETRY_DELAYS.length) await ctx.scheduler.runAfter(RETRY_DELAYS[attempt], internal.darnaOrders.send, { orderId, attempt: attempt + 1 });
    else console.error(`Electro Darna: order ${order.number} not sent after ${attempt + 1} tries (${problem})`);
  },
});

export const createdSince = internalQuery({
  args: { since: v.number(), paginationOpts: paginationOptsValidator },
  handler: async (ctx, { since, paginationOpts }): Promise<PaginationResult<Id<"orders">>> => {
    const rows = await ctx.db.query("orders").withIndex("by_created", (q) => q.gte("createdAt", since)).paginate(paginationOpts);
    return { ...rows, page: rows.page.map((o) => o._id) };
  },
});

/**
 * Sends again every order created since `since` (ms), for orders missed before the keys were set. Safe to repeat.
 * One page per run: a function can only schedule a limited number of others. `cursor` is for its own next runs.
 */
export const resend = internalAction({
  args: { since: v.number(), cursor: v.optional(v.string()) },
  handler: async (ctx, { since, cursor }): Promise<void> => {
    const { page, isDone, continueCursor } = await ctx.runQuery(internal.darnaOrders.createdSince, { since, paginationOpts: { numItems: 100, cursor: cursor ?? null } });
    for (const [i, orderId] of page.entries()) await ctx.scheduler.runAfter(i * 200, internal.darnaOrders.send, { orderId });
    if (!isDone) await ctx.scheduler.runAfter(page.length * 200, internal.darnaOrders.resend, { since, cursor: continueCursor });
  },
});
