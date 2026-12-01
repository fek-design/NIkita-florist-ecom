"use client";

// B1 and B1b: "Log ind med Face ID" (a passkey, DD-20), or email and password
// followed by a six-digit code by email (DD-41). After a code sign-in on a
// device without a passkey, the next screen offers to add Face ID.
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { startAuthentication } from "@simplewebauthn/browser";
import { adminFetch, maskEmail } from "@/lib/admin-api";
import styles from "./admin.module.css";

type Step = "start" | "code";

export function SignIn() {
  const router = useRouter();
  const [step, setStep] = useState<Step>("start");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [remember, setRemember] = useState(true);
  const [code, setCode] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function faceId() {
    setError(null);
    setBusy(true);
    try {
      const options = await (
        await adminFetch("/vaerksted/auth/passkey/options", { method: "POST" })
      ).json();
      const answer = await startAuthentication({ optionsJSON: options });
      const res = await adminFetch(
        `/vaerksted/auth/passkey/verify${remember ? "" : "?remember=0"}`,
        { method: "POST", body: JSON.stringify(answer) },
      );
      if (!res.ok) throw new Error();
      router.replace("/vaerksted");
    } catch {
      setError(
        "Face ID virkede ikke her. Log ind med adgangskode og en kode på mail.",
      );
    } finally {
      setBusy(false);
    }
  }

  async function sendCode(event?: React.FormEvent) {
    event?.preventDefault();
    setError(null);
    setBusy(true);
    const res = await adminFetch("/vaerksted/auth/password", {
      method: "POST",
      body: JSON.stringify({ email, password }),
    }).catch(() => null);
    setBusy(false);
    if (res?.ok) {
      setStep("code");
      setCode("");
    } else if (res?.status === 429) {
      const body = (await res.json().catch(() => ({}))) as { error?: string };
      setError(
        body.error === "too many tries"
          ? "For mange forkerte forsøg. Vent et kvarter, eller log ind med Face ID."
          : "Der er sendt mange koder. Vent et kvarter og prøv igen.",
      );
    } else if (res?.status === 401) {
      setError("Forkert e-mail eller adgangskode.");
    } else {
      setError("Der er ingen forbindelse. Prøv igen.");
    }
  }

  async function confirm(event: React.FormEvent) {
    event.preventDefault();
    setError(null);
    setBusy(true);
    const res = await adminFetch("/vaerksted/auth/code", {
      method: "POST",
      body: JSON.stringify({ code, remember }),
    }).catch(() => null);
    setBusy(false);
    if (res?.ok) router.replace("/vaerksted");
    else setError("Koden passer ikke, eller den er udløbet.");
  }

  if (step === "code") {
    return (
      <div className={`${styles.page} ${styles.centred}`}>
        <h1 className={styles.title}>Indtast koden</h1>
        <p>
          Vi har sendt en 6-cifret kode til {maskEmail(email)}. Den virker i 5
          minutter.
        </p>
        <form className={styles.form} onSubmit={confirm}>
          <label htmlFor="kode" className="visually-hidden">
            Koden fra mailen
          </label>
          <div className={styles.codeWrap}>
            {[0, 1, 2, 3, 4, 5].map((i) => (
              <span
                key={i}
                aria-hidden="true"
                data-next={i === Math.min(code.length, 5) ? "" : undefined}
              >
                {code[i] ?? ""}
              </span>
            ))}
            <input
              id="kode"
              className={styles.code}
              inputMode="numeric"
              autoComplete="one-time-code"
              pattern="[0-9]{6}"
              maxLength={6}
              value={code}
              onChange={(e) => setCode(e.target.value.replace(/\D/g, ""))}
              autoFocus
            />
          </div>
          {error && (
            <p className={styles.error} role="alert">
              {error}
            </p>
          )}
          <button
            type="submit"
            className={styles.primary}
            disabled={busy || code.length !== 6}
          >
            Bekræft
          </button>
        </form>
        <button
          type="button"
          className={styles.link}
          onClick={() => sendCode()}
        >
          Send en ny kode
        </button>
      </div>
    );
  }

  return (
    <div className={`${styles.page} ${styles.centred}`}>
      <Image
        src="/brand/logo-full-sand-160w@3x.png"
        alt="Nikita Nielsen"
        width={120}
        height={105}
        className={styles.logo}
        priority
      />
      <h1 className={styles.title}>Log ind</h1>
      <button
        type="button"
        className={styles.primary}
        onClick={faceId}
        disabled={busy}
      >
        Log ind med Face ID
      </button>
      <p className={styles.note}>
        Første gang på en ny telefon logger du ind med adgangskode og en kode på
        mail. Derefter er Face ID nok.
      </p>
      {error && (
        <p className={styles.error} role="alert">
          {error}
        </p>
      )}
      <p className={styles.divider}>Eller med adgangskode</p>
      <form className={styles.form} onSubmit={sendCode}>
        <div className={styles.field}>
          <label htmlFor="email" className={styles.label}>
            E-mail
          </label>
          <input
            id="email"
            type="email"
            autoComplete="username"
            className={styles.input}
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
        </div>
        <div className={styles.field}>
          <label htmlFor="adgangskode" className={styles.label}>
            Adgangskode
          </label>
          <input
            id="adgangskode"
            type="password"
            autoComplete="current-password"
            className={styles.input}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
        </div>
        <label className={styles.check}>
          <input
            type="checkbox"
            checked={remember}
            onChange={(e) => setRemember(e.target.checked)}
          />
          <span>Husk mig på denne telefon i 30 dage</span>
        </label>
        <button type="submit" className={styles.secondary} disabled={busy}>
          Log ind med adgangskode
        </button>
      </form>
    </div>
  );
}
