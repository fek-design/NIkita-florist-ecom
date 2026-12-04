"use client";

// Butiksoplysninger (spec shop-details, DD-44). A settings form in Polaris's
// pattern: grouped fields, one save button, a confirmation. Her public
// details and where orders go save together; every change is emailed to her
// login address by the backend. The login email has its own guarded change:
// new address, Face ID, then the code sent to the new address.
import { useEffect, useState } from "react";
import { startAuthentication } from "@simplewebauthn/browser";
import { adminFetch, refreshShop } from "@/lib/admin-api";
import styles from "./admin.module.css";

type Details = {
  name: string;
  street: string;
  postcode: string;
  town: string;
  phone: string;
  email: string;
  cvr: string | null;
  facebookUrl: string | null;
  ordersEmail: string;
};

type Field = {
  key: keyof Details;
  label: string;
  type?: string;
  hint?: string;
};

const PUBLIC: Field[] = [
  { key: "name", label: "Butikkens navn" },
  { key: "street", label: "Adresse" },
  { key: "postcode", label: "Postnummer" },
  { key: "town", label: "By" },
  { key: "phone", label: "Telefon", type: "tel" },
  { key: "email", label: "E-mail til kunder", type: "email" },
  {
    key: "cvr",
    label: "CVR-nr.",
    hint: "8 cifre. Står i bunden af hver side.",
  },
  {
    key: "facebookUrl",
    label: "Facebook-side",
    type: "url",
    hint: "Fx https://www.facebook.com/dinside",
  },
];

export function ShopDetailsForm() {
  const [details, setDetails] = useState<Details | null>(null);
  const [loginEmail, setLoginEmail] = useState("");
  const [passkeys, setPasskeys] = useState(0);
  const [status, setStatus] = useState<{ ok: boolean; text: string } | null>(
    null,
  );
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    adminFetch("/vaerksted/shop")
      .then((r) => r.json())
      .then((body: Details & { loginEmail: string }) => {
        const { loginEmail: login, ...rest } = body;
        setDetails(rest);
        setLoginEmail(login);
      })
      .catch(() =>
        setStatus({ ok: false, text: "Oplysningerne kunne ikke hentes." }),
      );
    adminFetch("/vaerksted/auth/me")
      .then((r) => r.json())
      .then((me: { passkeys: number }) => setPasskeys(me.passkeys))
      .catch(() => {});
  }, []);

  if (!details) {
    return (
      <div className={styles.page} aria-busy="true">
        <h1>Butiksoplysninger</h1>
        {status && <p className={styles.error}>{status.text}</p>}
      </div>
    );
  }

  const set = (key: keyof Details, value: string) =>
    setDetails((d) =>
      d
        ? {
            ...d,
            [key]:
              (key === "cvr" || key === "facebookUrl") && value.trim() === ""
                ? null
                : value,
          }
        : d,
    );

  async function save(event: React.FormEvent) {
    event.preventDefault();
    setSaving(true);
    setStatus(null);
    const res = await adminFetch("/vaerksted/shop", {
      method: "PUT",
      body: JSON.stringify(details),
    }).catch(() => null);
    setSaving(false);
    if (res?.ok) {
      const body = (await res.json()) as { changed: string[] };
      if (body.changed.length > 0) await refreshShop(["shop"]);
      setStatus({
        ok: true,
        text:
          body.changed.length > 0
            ? "Gemt. Butikken viser det nu, og du har fået en mail om ændringen."
            : "Intet var ændret.",
      });
    } else {
      setStatus({
        ok: false,
        text: "Tjek felterne: postnummer 4 cifre, CVR-nr. 8 cifre, Facebook som et link til facebook.com.",
      });
    }
  }

  const field = (f: Field) => (
    <div className={styles.field} key={f.key}>
      <label htmlFor={`f-${f.key}`} className={styles.label}>
        {f.label}
      </label>
      <input
        id={`f-${f.key}`}
        className={styles.input}
        type={f.type ?? "text"}
        value={details[f.key] ?? ""}
        onChange={(e) => set(f.key, e.target.value)}
        aria-describedby={f.hint ? `h-${f.key}` : undefined}
      />
      {f.hint && (
        <p id={`h-${f.key}`} className={styles.hint}>
          {f.hint}
        </p>
      )}
    </div>
  );

  return (
    <div className={styles.page}>
      <h1>Butiksoplysninger</h1>
      <form className={styles.form} onSubmit={save}>
        <fieldset className={styles.section}>
          <legend>Det kunderne ser</legend>
          <p className={styles.hint}>
            Står i bunden af hver side, på ordresiden og i mails til kunderne.
          </p>
          {PUBLIC.map(field)}
        </fieldset>
        <fieldset className={styles.section}>
          <legend>Ordrer</legend>
          {field({
            key: "ordersEmail",
            label: "Ordrer sendes til",
            type: "email",
            hint: "Her kommer en seddel for hver ny ordre. Det kan også være din printers e-mail.",
          })}
        </fieldset>
        {status && (
          <p
            className={status.ok ? styles.success : styles.error}
            role={status.ok ? "status" : "alert"}
          >
            {status.text}
          </p>
        )}
        <button type="submit" className={styles.primary} disabled={saving}>
          Gem
        </button>
      </form>
      <LoginEmail
        current={loginEmail}
        passkeys={passkeys}
        onChanged={setLoginEmail}
      />
    </div>
  );
}

type Step = "idle" | "new" | "code";

/** New address, then Face ID, then the code sent to the new address. */
function LoginEmail({
  current,
  passkeys,
  onChanged,
}: {
  current: string;
  passkeys: number;
  onChanged: (email: string) => void;
}) {
  const [step, setStep] = useState<Step>("idle");
  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(
    null,
  );

  async function confirmAndSend(event: React.FormEvent) {
    event.preventDefault();
    setMessage(null);
    try {
      const options = await (
        await adminFetch("/vaerksted/auth/passkey/confirm/options", {
          method: "POST",
        })
      ).json();
      const answer = await startAuthentication({ optionsJSON: options });
      const ok = await adminFetch("/vaerksted/auth/passkey/confirm/verify", {
        method: "POST",
        body: JSON.stringify(answer),
      });
      if (!ok.ok) throw new Error();
    } catch {
      setMessage({ ok: false, text: "Face ID blev ikke bekræftet." });
      return;
    }
    const res = await adminFetch("/vaerksted/login-email/start", {
      method: "POST",
      body: JSON.stringify({ newEmail: email }),
    });
    if (res.ok) {
      setStep("code");
      setMessage(null);
    } else {
      setMessage({
        ok: false,
        text:
          res.status === 429
            ? "Der er sendt mange koder. Vent et kvarter."
            : "Tjek den nye e-mail og prøv igen.",
      });
    }
  }

  async function finish(event: React.FormEvent) {
    event.preventDefault();
    const res = await adminFetch("/vaerksted/login-email/confirm", {
      method: "POST",
      body: JSON.stringify({ code }),
    });
    if (res.ok) {
      const body = (await res.json()) as { loginEmail: string };
      onChanged(body.loginEmail);
      setStep("idle");
      setMessage({
        ok: true,
        text: "Login-e-mailen er skiftet. Den gamle adresse har fået besked.",
      });
    } else {
      setMessage({
        ok: false,
        text: "Koden passer ikke, eller den er udløbet.",
      });
    }
  }

  return (
    <section className={styles.section} aria-labelledby="login">
      <h2 id="login" className={styles.sectionTitle}>
        Login
      </h2>
      <p>
        Login-e-mail: <strong>{current}</strong>
      </p>
      <p className={styles.hint}>
        Her kommer koden, når Face ID ikke er ved hånden.
      </p>
      {message && (
        <p
          className={message.ok ? styles.success : styles.error}
          role={message.ok ? "status" : "alert"}
        >
          {message.text}
        </p>
      )}
      {step === "idle" &&
        (passkeys > 0 ? (
          <button
            type="button"
            className={styles.secondary}
            onClick={() => setStep("new")}
          >
            Skift login-e-mail
          </button>
        ) : (
          <p className={styles.hint}>
            For at skifte login-e-mail skal Face ID være sat op først (tilbydes
            på I dag).
          </p>
        ))}
      {step === "new" && (
        <form className={styles.form} onSubmit={confirmAndSend}>
          <div className={styles.field}>
            <label htmlFor="ny-email" className={styles.label}>
              Ny login-e-mail
            </label>
            <input
              id="ny-email"
              type="email"
              className={styles.input}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>
          <button type="submit" className={styles.primary}>
            Bekræft med Face ID og send kode
          </button>
        </form>
      )}
      {step === "code" && (
        <form className={styles.form} onSubmit={finish}>
          <div className={styles.field}>
            <label htmlFor="skift-kode" className={styles.label}>
              Koden sendt til {email}
            </label>
            <input
              id="skift-kode"
              className={styles.input}
              inputMode="numeric"
              autoComplete="one-time-code"
              maxLength={6}
              value={code}
              onChange={(e) => setCode(e.target.value.replace(/\D/g, ""))}
            />
          </div>
          <button type="submit" className={styles.primary}>
            Skift login-e-mail
          </button>
        </form>
      )}
    </section>
  );
}
