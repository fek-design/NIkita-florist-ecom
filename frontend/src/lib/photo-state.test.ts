import { describe, expect, it } from "vitest";
import { photoState } from "./photo-state";

describe("photoState (spec storefront: images load without jumps)", () => {
  it("is still when there is no photo, so no wave runs forever", () => {
    expect(photoState(null, null)).toBe("none");
  });

  it("loads until that photo has arrived", () => {
    expect(photoState("/a.jpg", null)).toBe("loading");
    expect(photoState("/a.jpg", "/a.jpg")).toBe("loaded");
  });

  it("loads while the page is still fetching which photo it is", () => {
    expect(photoState(null, null, true)).toBe("loading");
  });

  it("loads again when the photo changes to another size", () => {
    expect(photoState("/stor.jpg", "/mellem.jpg")).toBe("loading");
  });
});
