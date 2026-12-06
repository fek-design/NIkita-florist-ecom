// The key terms in plain words (change legal-and-help-pages): the same
// sentences open the terms page ("Det vigtigste") and the confirmation email
// ("Godt at vide"), so the customer keeps them on a durable medium
// (forbrugeraftaleloven). The frontend's summary box is checked against this
// file by a test, so the two cannot drift apart unnoticed.
import terms from "./key-terms.json" with { type: "json" };

export const KEY_TERMS: {
  prices: string;
  withdrawal: string;
  complaint: string;
} = terms;
