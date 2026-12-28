import type { DeliveryZone, SiteSettings } from "./types";

type CodQuote = { codAvailable: boolean } | null | undefined;

/**
 * Whether the checkout shows "Paiement à la livraison" as available.
 * Display only: the order is still checked again by Convex.
 * - No city chosen yet: available whenever the shop takes cash on delivery, so the shopper never
 *   reads "pas disponible" before choosing a city.
 * - City chosen: the server quote decides; while it loads, the city's own `cod` flag.
 */
export function codShownAvailable(
  settings: Pick<SiteSettings, "codEnabled">,
  zone: Pick<DeliveryZone, "cod"> | null | undefined,
  quote: CodQuote,
): boolean {
  if (!settings.codEnabled) return false;
  if (!zone) return true;
  if (quote) return quote.codAvailable;
  return Boolean(zone.cod);
}
