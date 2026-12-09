import { describe, expect, it } from "vitest";
import { heroPhoto } from "./hero";
import { NIKITA_PHOTO, standInFor } from "./stand-ins";

describe("heroPhoto (photo-direction D7)", () => {
  const main = { url: "/api/photos/7", alt: "Buket: Bisættelse, mellem" };
  const hero = { url: "/api/photos/9", alt: "Buket: Bisættelse på bordet" };

  it("shows the featured bouquet's hero photo first", () => {
    expect(heroPhoto({ mainPhoto: main, heroPhoto: hero })).toEqual(hero);
  });

  it("falls back to its Mellem photo when it has no hero photo", () => {
    expect(heroPhoto({ mainPhoto: main, heroPhoto: null })).toEqual(main);
  });

  it("falls back to Nikita when the featured bouquet has no photo", () => {
    expect(heroPhoto({ mainPhoto: null, heroPhoto: null })).toEqual(
      NIKITA_PHOTO,
    );
  });

  it("falls back to Nikita when nothing is featured", () => {
    expect(heroPhoto(null)).toEqual(NIKITA_PHOTO);
  });
});

describe("standInFor", () => {
  it("gives a stock stand-in locally and on previews", () => {
    expect(standInFor("tak", undefined)?.url).toMatch(/^\/stand-ins\//);
    expect(standInFor("tak", "preview")?.url).toMatch(/^\/stand-ins\//);
  });

  it("never gives a stock stand-in in production", () => {
    expect(standInFor("tak", "production")).toBeNull();
    expect(standInFor("jul-og-advent", "production")).toBeNull();
  });
});
