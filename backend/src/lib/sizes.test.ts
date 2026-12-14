import { describe, expect, it } from "vitest";
import { SIZE_NAME, sizeText } from "./sizes.js";

describe("sizes", () => {
  it("names a custom amount the same everywhere", () => {
    expect(SIZE_NAME.eget).toBe("Eget beløb");
    expect(sizeText("mellem", 40000)).toBe("Mellem");
    // On the slip the florist needs the amount she makes it for.
    expect(sizeText("eget", 42500)).toBe("Eget beløb 425 kr.");
  });
});
