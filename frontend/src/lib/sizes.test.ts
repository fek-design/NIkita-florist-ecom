import { describe, expect, it } from "vitest";
import { customAmount } from "./sizes";

// Change custom-amount: whole kroner, from Lille up to the ceiling.
describe("customAmount", () => {
  const min = 30000;
  const max = 500000;

  it("reads whole kroner as øre", () => {
    expect(customAmount("425", min, max)).toEqual({ oere: 42500, ok: true });
  });

  it("accepts a thousands point, spaces and kr.", () => {
    expect(customAmount("1.250 kr.", min, max)).toEqual({
      oere: 125000,
      ok: true,
    });
  });

  it("refuses below the occasion's Lille price and above the ceiling", () => {
    expect(customAmount("299", min, max)?.ok).toBe(false);
    expect(customAmount("300", min, max)?.ok).toBe(true);
    expect(customAmount("5000", min, max)?.ok).toBe(true);
    expect(customAmount("5001", min, max)?.ok).toBe(false);
  });

  it("refuses øre and letters, and says nothing about an empty field", () => {
    expect(customAmount("425,50", min, max)?.ok).toBe(false);
    expect(customAmount("fire", min, max)?.ok).toBe(false);
    expect(customAmount("", min, max)).toBeNull();
  });
});
