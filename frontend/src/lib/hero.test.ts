import { describe, expect, it } from "vitest";
import { heroPhoto } from "./hero";
import { HERO_PHOTO } from "./shop-photos";
import { standInFor } from "./stand-ins";

describe("heroPhoto (photo-direction D7)", () => {
  const main = { url: "/api/photos/7", alt: "Buket: Bisættelse, mellem" };
  const hero = { url: "/api/photos/9", alt: "Buket: Bisættelse på bordet" };

  it("shows the featured bouquet's hero photo first", () => {
    expect(heroPhoto({ mainPhoto: main, heroPhoto: hero })).toEqual(hero);
  });

  it("shows the shop's hero photo, not the product cutout, without one", () => {
    expect(heroPhoto({ mainPhoto: main, heroPhoto: null })).toEqual(HERO_PHOTO);
  });

  it("shows the shop's hero photo when nothing is featured", () => {
    expect(heroPhoto(null)).toEqual(HERO_PHOTO);
  });
});

describe("standInFor", () => {
  it("gives the stand-in bouquet locally and on previews", () => {
    expect(standInFor("tak", undefined)?.url).toMatch(/^\/stand-ins\//);
    expect(standInFor("tak", "preview")?.url).toMatch(/^\/stand-ins\//);
  });

  it("never gives a stand-in in production", () => {
    expect(standInFor("tak", "production")).toBeNull();
    expect(standInFor("jul-og-advent", "production")).toBeNull();
  });
});
