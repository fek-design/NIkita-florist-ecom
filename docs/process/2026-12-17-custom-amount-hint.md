# The hint under "Læg i kurven" names the custom amount (17 Dec 2026)

**Goal.** Fix a bug the usability test found ([synthesis](../research/2026-12-16-usability-test/synthesis.md), problem 1, on the `docs/report-evidence` branch).

**Problem.** With "Eget beløb" chosen and an amount below the minimum (P2 typed 100 kr.), and the place and day already chosen, the button was grey and the hint under it read "Vælg først ." with nothing in it. The red line "Skriv et helt beløb fra …" sat higher up by the field, out of view, so P2 could not tell why the button did not work until the facilitator told her. Cause: `order-form.tsx` builds the hint from a list of missing choices, and an invalid amount was not in the list; it only made the price undefined.

**Options.**
- Add the amount to the list of missing choices, so the hint says "Vælg først et beløb fra 250 kr. til 5.000 kr." (chosen: the hint already exists to say what is open, and it sits by the button the person is pressing; Nielsen's heuristic 9, help users recognise and recover from errors).
- Scroll to the field and focus it when the grey button is pressed (rejected for now: a disabled button gets no press, and making it pressable is a bigger change than a fix).
- Hide the hint when nothing is listed (rejected: then the button is grey with no reason at all).

**Decision.** The amount goes first in the list, in page order. As a guard, a missing price for any other reason now says "en størrelse", so the hint can never be empty again.

**Checked.** The e2e test for Eget beløb now also expects "Vælg først et beløb fra 300 kr. til 5.000 kr." after an amount below the minimum (Bisættelse in the seed); the storefront and checkout specs pass (17 tests), with typecheck and lint.

**Open.** None.
