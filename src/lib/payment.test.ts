import { describe, expect, test } from "vitest";
import { codShownAvailable } from "./payment";

const on = { codEnabled: true };
const off = { codEnabled: false };

describe("cash on delivery at checkout (MAK-D-01)", () => {
  test("before a city is chosen, COD shows as available, even though the server quote says no", () => {
    expect(codShownAvailable(on, undefined, undefined)).toBe(true);
    expect(codShownAvailable(on, null, { codAvailable: false })).toBe(true);
  });
  test("a city that excludes COD shows it as unavailable", () => {
    expect(codShownAvailable(on, { cod: false }, { codAvailable: false })).toBe(false);
    expect(codShownAvailable(on, { cod: false }, null)).toBe(false);
  });
  test("a city that allows COD shows it as available", () => {
    expect(codShownAvailable(on, { cod: true }, { codAvailable: true })).toBe(true);
    expect(codShownAvailable(on, { cod: true }, null)).toBe(true);
  });
  test("the server quote wins once a city is chosen", () => {
    expect(codShownAvailable(on, { cod: true }, { codAvailable: false })).toBe(false);
  });
  test("a shop with COD switched off never shows it as available", () => {
    expect(codShownAvailable(off, undefined, undefined)).toBe(false);
    expect(codShownAvailable(off, { cod: true }, { codAvailable: true })).toBe(false);
  });
});
