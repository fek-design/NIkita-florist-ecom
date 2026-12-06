import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { KEY_TERMS } from "./key-terms";

describe("KEY_TERMS", () => {
  it("matches the backend's sentences in the confirmation email", () => {
    const backend = JSON.parse(
      readFileSync(
        new URL("../../../backend/src/legal/key-terms.json", import.meta.url),
        "utf8",
      ),
    );
    expect(KEY_TERMS).toEqual(backend);
  });
});
