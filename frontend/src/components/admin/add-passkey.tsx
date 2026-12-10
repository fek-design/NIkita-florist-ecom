"use client";

// After a sign-in by code on a device without a passkey: offer Face ID for
// next time (DD-20), one tap; "Ikke nu" hides it for this visit.
import { useState, useSyncExternalStore } from "react";
import {
  browserSupportsWebAuthn,
  startRegistration,
} from "@simplewebauthn/browser";
import { adminFetch } from "@/lib/admin-api";
import styles from "./admin.module.css";

// WebAuthn exists only in the browser, so the server renders nothing and the
// browser adds the panel after hydration; reading it during render made the
// two disagree (hydration error on I dag, found 10 Dec).
const noSubscribe = () => () => {};
function useWebAuthn() {
  return useSyncExternalStore(
    noSubscribe,
    () => browserSupportsWebAuthn(),
    () => false,
  );
}

export function AddPasskey() {
  const supported = useWebAuthn();
  const [hidden, setHidden] = useState(false);
  const [done, setDone] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  if (hidden || !supported) return null;

  // Once added, the panel stays with the confirmation; a page refresh here
  // would remove it at once (found in the browser check, 30 Nov).
  if (done) {
    return (
      <section className={styles.panel} role="status">
        <p>Face ID er sat op. Næste gang er ét tryk nok.</p>
      </section>
    );
  }

  async function add() {
    setMessage(null);
    try {
      const options = await (
        await adminFetch("/vaerksted/auth/passkey/register/options", {
          method: "POST",
        })
      ).json();
      const answer = await startRegistration({ optionsJSON: options });
      const res = await adminFetch("/vaerksted/auth/passkey/register/verify", {
        method: "POST",
        body: JSON.stringify({ response: answer, name: navigator.platform }),
      });
      if (!res.ok) throw new Error();
      setDone(true);
    } catch {
      setMessage("Face ID blev ikke sat op. Du kan prøve igen senere.");
    }
  }

  return (
    <section className={styles.panel} aria-labelledby="faceid">
      <h2 id="faceid">Brug Face ID næste gang?</h2>
      <p>Så logger du ind med ét tryk, uden adgangskode og kode.</p>
      {message && <p role="status">{message}</p>}
      <button type="button" className={styles.primary} onClick={add}>
        Tilføj Face ID
      </button>
      <button
        type="button"
        className={styles.link}
        onClick={() => setHidden(true)}
      >
        Ikke nu
      </button>
    </section>
  );
}
