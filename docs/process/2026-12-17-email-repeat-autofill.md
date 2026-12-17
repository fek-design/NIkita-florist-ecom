# "Gentag e-mail" is typed once, the first email may be filled (17 Dec 2026)

**Goal.** Keep the check that the email is right, without making the buyer type the address twice in the common case. Change to DD-25 (decision log).

**Inputs.** The usability test (17 Dec, `docs/research/2026-12-16-usability-test/synthesis.md` on the `docs/report-evidence` branch): both participants typed both fields by hand; P1 made several typos and needed help, P2 found it "lidt irriterende at skrive to gange". The source check of 16 Dec: with `autocomplete="email"` on both fields, a browser can fill both with a saved address, and then the second field checks nothing.

**Options.**
- Keep both fields fillable (the state before): two fields to fill, and the check is empty whenever the browser fills both.
- Remove "Gentag e-mail": one field, no check; the typo suggestion ("Mente du …?") and the email shown before "Betal" remain.
- Autofill on the first field, off on the second (chosen, Felix): a saved address fills the first field, the buyer types it once in the second, and a typo in either is caught. Felix: "that nails two birds with one stone".
- Block paste in the second field: rejected; it breaks password managers and assistive tools, and is advised against.

**Decision.** `autoComplete="off"` on "Gentag e-mail"; the first field keeps `autoComplete="email"`. Principle: error prevention (Nielsen's heuristic 5); Felix's decision.

**Checked.** A new e2e test asserts the two attributes; the checkout spec passes (7 tests), with typecheck and lint.

**Open.** Browsers do not always obey `autocomplete="off"`, especially on fields they recognise as email. Felix checks on his phone (Chrome on Android) and in Safari on an iPhone that the second field is no longer filled; if a browser still fills it, the next step is a field name the browser does not recognise as email.
