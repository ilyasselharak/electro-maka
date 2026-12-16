import { describe, expect, test } from "vitest";
import { defaultSettings, defaultZones } from "@/data/store-defaults";
import { countryFee, feeFor, feeKnown } from "./delivery";

const on = { deliveryConfirmed: true };
const off = { deliveryConfirmed: false };
const zone = { fee: 60, freeFrom: 3000, placeholder: false };

describe("delivery fees", () => {
  test("need both the global switch and the city to be confirmed", () => {
    expect(feeKnown(on, zone)).toBe(true);
    expect(feeKnown(off, zone)).toBe(false);
    expect(feeKnown(on, { placeholder: true })).toBe(false);
    expect(feeKnown(on, null)).toBe(false);
  });
  test("free threshold", () => {
    expect(feeFor(zone, 2999)).toBe(60);
    expect(feeFor(zone, 3000)).toBe(0);
  });
  test("country fee is the highest one, and unknown while a city is a placeholder", () => {
    expect(countryFee(on, [zone, { fee: 90, placeholder: false }])).toBe(90);
    expect(countryFee(on, [zone, { fee: 0, placeholder: true }])).toBeNull();
    expect(countryFee(on, [])).toBeNull();
  });
  test("a fresh shop never announces a fee", () => {
    expect(defaultZones.every((z) => z.placeholder && !feeKnown(defaultSettings, z))).toBe(true);
    expect(countryFee(defaultSettings, defaultZones)).toBeNull();
  });
});
