import { describe, expect, it } from "vitest";
import type { OccasionPhoto } from "./catalog";
import { photoFor } from "./photo-for";

const photo = (
  role: OccasionPhoto["role"],
  tier: OccasionPhoto["tier"],
): OccasionPhoto => ({
  url: `/api/photos/${role}-${tier}`,
  alt: `${role} ${tier}`,
  role,
  tier,
});

describe("photoFor (spec storefront: the photo follows the chosen size)", () => {
  const all = [
    photo("hero", null),
    photo("main", "mellem"),
    photo("main", "stor"),
  ];

  it("shows the chosen size's own photo", () => {
    expect(photoFor(all, "stor")?.url).toBe("/api/photos/main-stor");
  });

  it("falls back to Mellem when the size has no photo", () => {
    expect(photoFor(all, "lille")?.url).toBe("/api/photos/main-mellem");
  });

  it("without Mellem, shows another size's photo, like the card", () => {
    expect(photoFor([photo("main", "lille")], "mellem")?.url).toBe(
      "/api/photos/main-lille",
    );
  });

  it("is none without a size photo, never the hero photo", () => {
    expect(photoFor([photo("hero", null)], "lille")).toBeNull();
    expect(photoFor([], "mellem")).toBeNull();
  });
});
