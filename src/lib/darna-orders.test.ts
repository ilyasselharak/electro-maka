import { describe, expect, test } from "vitest";
import type { Id } from "../../convex/_generated/dataModel";
import { toDarnaOrder } from "../../convex/darnaOrders";

const order = {
  number: "MK26-1001",
  createdAt: 1798250000000,
  customer: { name: "Test Client", phone: "+212600000000", city: "Rabat", zoneId: "rabat", address: "1 rue Test", notes: "Appeler avant" },
  items: [{ productId: "p1" as Id<"products">, sku: "SKU-1", slug: "four", name: "Four", finish: "Inox", unitPrice: 1990, qty: 2, image: "/four.webp" }],
  subtotal: 3980,
  discount: 100,
  deliveryFee: 40,
  total: 3920,
  paymentMethod: "cod" as const,
};

describe("order sent to Electro Darna", () => {
  test("has exactly the expected fields, amounts in MAD", () => {
    expect(toDarnaOrder(order)).toStrictEqual({
      number: "MK26-1001",
      createdAt: 1798250000000,
      customer: { name: "Test Client", phone: "+212600000000", city: "Rabat", address: "1 rue Test", note: "Appeler avant" },
      items: [{ name: "Four", sku: "SKU-1", quantity: 2, unitPrice: 1990, lineTotal: 3980 }],
      subtotal: 3980,
      discount: 100,
      deliveryFee: 40,
      total: 3920,
      paymentMethod: "cod",
    });
  });
  test("says when the delivery fee is still to confirm", () => {
    expect(toDarnaOrder({ ...order, deliveryPending: true }).customer.note).toBe("Appeler avant\nFrais de livraison à confirmer avec le client.");
  });
  test("leaves the note out when the customer wrote none", () => {
    expect(toDarnaOrder({ ...order, customer: { ...order.customer, notes: undefined } }).customer).not.toHaveProperty("note");
  });
});
