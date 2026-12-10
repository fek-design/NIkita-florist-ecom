// The key terms in plain words (change legal-and-help-pages). The backend
// owns them (backend/src/legal/key-terms.json: the confirmation email); the
// terms page's "Det vigtigste" uses the same sentences, and key-terms.test.ts
// fails if the two copies differ.
export const KEY_TERMS = {
  prices: "Alle priser er inkl. moms.",
  withdrawal:
    "Friske blomster holder kort tid, så de er undtaget fra fortrydelsesretten.",
  complaint:
    "Er der noget galt med buketten, så kontakt os hurtigst muligt, gerne samme dag, så finder vi en løsning.",
} as const;

/** The date the current terms and privacy policy apply from. */
export const LEGAL_DATE = "5. december 2026";

/** The privacy policy's own date: 10 Dec added IP addresses, unpaid
 *  checkouts and backups (hardening). Earlier versions are in git. */
export const PRIVACY_DATE = "10. december 2026";
