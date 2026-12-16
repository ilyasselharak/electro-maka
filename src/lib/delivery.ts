import type { DeliveryZone, SiteSettings } from "./types";

type ZoneFee = Pick<DeliveryZone, "fee" | "freeFrom" | "placeholder">;

/**
 * A delivery fee may be shown, charged or sent to Google only when the owner confirmed both the
 * global switch (Admin → Paramètres) and that city (Admin → Livraison). Otherwise the order is
 * taken without a fee and marked "to be agreed by phone".
 */
export const feeKnown = (settings: Pick<SiteSettings, "deliveryConfirmed">, zone: Pick<DeliveryZone, "placeholder"> | null | undefined): boolean =>
  Boolean(settings.deliveryConfirmed && zone && !zone.placeholder);

export const feeFor = (zone: ZoneFee, subtotal: number): number => (zone.freeFrom != null && subtotal >= zone.freeFrom ? 0 : zone.fee);

/** Highest fee of the country, for Google (never announce less than what is charged); null while any active city is unconfirmed. */
export function countryFee(settings: Pick<SiteSettings, "deliveryConfirmed">, zones: ZoneFee[]): number | null {
  if (!zones.length || zones.some((z) => !feeKnown(settings, z))) return null;
  return Math.max(...zones.map((z) => z.fee));
}
