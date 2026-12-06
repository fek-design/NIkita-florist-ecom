import { describe, expect, it } from "vitest";
import { filterQuestions, helpQuestions } from "./help";

const questions = helpQuestions({
  fee: "80 kr.",
  card: "20 kr.",
  days: "mandag til lørdag",
  cutoff: "kl. 18",
  hours: "mandag–lørdag 9–18",
  area: "Holbæk og omegn",
  address: "Tuse Byvej 94, 4300 Tuse",
});
const ids = (query: string) =>
  filterQuestions(questions, query).map((q) => q.id);

describe("filterQuestions", () => {
  it("shows every question when nothing is typed", () => {
    expect(ids("  ")).toHaveLength(questions.length);
  });

  it('finds refunds and withdrawal from "penge tilbage"', () => {
    expect(ids("penge tilbage").sort()).toEqual(["aflyst", "fortryde", "galt"]);
  });

  it("matches the visitor's own word, not only the question's", () => {
    expect(ids("fragt")).toEqual(["pris-levering"]);
    expect(ids("MobilePay")).toContain("betale");
  });

  it("ignores case and punctuation", () => {
    expect(ids("Cookies?")).toEqual(["cookies"]);
  });

  it("finds nothing for a word no question has", () => {
    expect(ids("gavekort")).toEqual([]);
  });

  it("puts the settings' facts into the answers", () => {
    const fee = questions.find((q) => q.id === "pris-levering")!;
    expect(fee.answer).toContain("80 kr.");
  });

  it("has exactly four most-asked questions", () => {
    expect(questions.filter((q) => q.top)).toHaveLength(4);
  });
});
