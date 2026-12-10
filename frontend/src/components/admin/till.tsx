"use client";

// "+ Ny ordre" (B8a, B8b; DD-21: a till, as in restaurants: type, then
// occasion, then size, then details). Choices are radio buttons drawn as
// buttons, so the keyboard and screen readers work as in any form. A sale in
// the shop is registered from the first step; a phone order goes on to the
// pickup time, the customer and the payment, and opens the new order.
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { CheckIcon } from "@/components/icons";
import { adminFetch } from "@/lib/admin-api";
import { TIER, type TillData } from "@/lib/admin-orders";
import type { LineSize } from "@/lib/catalog";
import { addDays, shortDate } from "@/lib/dates";
import { kroner } from "@/lib/format";
import { customAmount, DEFAULT_MAX_CUSTOM_OERE } from "@/lib/sizes";
import styles from "./admin.module.css";

type Slot = { hour: number; label: string; available: boolean };

function Choice({
  name,
  value,
  checked,
  onChange,
  disabled,
  wide,
  children,
}: {
  name: string;
  value: string;
  checked: boolean;
  onChange: () => void;
  disabled?: boolean;
  wide?: boolean;
  children: React.ReactNode;
}) {
  return (
    <label
      className={wide ? `${styles.choice} ${styles.choiceWide}` : styles.choice}
      data-disabled={disabled || undefined}
    >
      <input
        type="radio"
        name={name}
        value={value}
        checked={checked}
        onChange={onChange}
        disabled={disabled}
      />
      <span className={styles.choiceText}>{children}</span>
      {checked && <CheckIcon size={16} className={styles.choiceCheck} />}
    </label>
  );
}

export function Till({ data, today }: { data: TillData; today: string }) {
  const router = useRouter();
  const [type, setType] = useState<"phone" | "shop">("phone");
  const [occasionId, setOccasionId] = useState<number | null>(null);
  const [tier, setTier] = useState<LineSize | null>(null);
  // "Eget beløb" (change custom-amount): whole kroner, from the occasion's
  // Lille price; the field starts at Mellem's.
  const [typed, setTyped] = useState("");
  const [typedTouched, setTypedTouched] = useState(false);
  const [withCard, setWithCard] = useState(false);
  const [card, setCard] = useState("");
  const [wish, setWish] = useState("");
  const [step, setStep] = useState<1 | 2>(1);
  const [day, setDay] = useState<"today" | "tomorrow" | "other">("tomorrow");
  const [otherDate, setOtherDate] = useState(addDays(today, 2));
  // Slots per date: a new date shows "Henter…" until its own answer comes.
  const [slotsFor, setSlotsFor] = useState<{
    date: string;
    slots: Slot[];
  } | null>(null);
  const [slotHour, setSlotHour] = useState<number | null>(null);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [paid, setPaid] = useState(false);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(
    null,
  );

  const occasion = data.occasions.find((o) => o.id === occasionId) ?? null;
  const tierPrice = (t: string) =>
    occasion?.tiers.find((x) => x.tier === t)?.priceOere;
  const minCustom = tierPrice("lille") ?? 0;
  const maxCustom = data.maxCustomAmountOere ?? DEFAULT_MAX_CUSTOM_OERE;
  const custom =
    tier === "eget" ? customAmount(typed, minCustom, maxCustom) : null;
  const customOk = tier !== "eget" || !!custom?.ok;
  const customError =
    tier === "eget" && typedTouched && !custom?.ok
      ? `Skriv et helt beløb fra ${kroner(minCustom)} til ${kroner(maxCustom)}`
      : null;
  const price =
    tier === "eget"
      ? custom?.ok
        ? custom.oere
        : 0
      : (tierPrice(tier ?? "") ?? 0);
  // "lille buket" or "eget beløb", as on the slip.
  const what = (t: LineSize) =>
    t === "eget" ? "eget beløb" : `${TIER[t].toLowerCase()} buket`;
  const amountPart = tier === "eget" ? { amountOere: price } : {};
  const ready = !!occasion && !!tier && customOk;
  const cardPrice =
    type === "phone" && withCard && card.trim() ? data.cardPriceOere : 0;
  const total = price + cardPrice;
  const date =
    day === "today"
      ? today
      : day === "tomorrow"
        ? addDays(today, 1)
        : otherDate;

  const slots = slotsFor?.date === date ? slotsFor.slots : null;

  useEffect(() => {
    if (step !== 2) return;
    let live = true;
    fetch(`/api/pickup/slots?date=${date}`)
      .then((r) => r.json())
      .then(
        (body: { slots: Slot[] }) =>
          live && setSlotsFor({ date, slots: body.slots }),
      )
      .catch(() => live && setSlotsFor({ date, slots: [] }));
    return () => {
      live = false;
    };
  }, [step, date]);

  function chooseDay(next: "today" | "tomorrow" | "other") {
    setDay(next);
    setSlotHour(null);
  }

  async function send(body: object) {
    setBusy(true);
    setMessage(null);
    const res = await adminFetch("/vaerksted/orders", {
      method: "POST",
      body: JSON.stringify(body),
    }).catch(() => null);
    setBusy(false);
    return res;
  }

  async function registerSale() {
    if (!occasion || !tier || !ready) {
      setTypedTouched(true);
      return;
    }
    const res = await send({
      type: "shop",
      occasionId: occasion.id,
      tier,
      ...amountPart,
    });
    if (res?.ok) {
      setMessage({
        ok: true,
        text: `Salg registreret: ${occasion.name}, ${what(tier)} · ${kroner(price)}`,
      });
      // Ready for the next customer.
      setOccasionId(null);
      setTier(null);
      setTyped("");
      setTypedTouched(false);
    } else {
      setMessage({ ok: false, text: "Salget blev ikke gemt. Prøv igen." });
    }
  }

  async function createPhoneOrder(event: React.FormEvent) {
    event.preventDefault();
    if (!occasion || !tier || slotHour === null) {
      setMessage({ ok: false, text: "Vælg et tidspunkt." });
      return;
    }
    const res = await send({
      type: "phone",
      occasionId: occasion.id,
      tier,
      ...amountPart,
      cardMessage: withCard ? card : "",
      wish,
      date,
      slotHour,
      name,
      phone,
      paid,
    });
    if (res?.ok) {
      const { id } = (await res.json()) as { id: number };
      router.push(`/vaerksted/ordre/${id}`);
      return;
    }
    if (res?.status === 409) {
      setMessage({
        ok: false,
        text: "Tidspunktet blev lige optaget. Vælg et andet.",
      });
      setSlotHour(null);
      const fresh = await fetch(`/api/pickup/slots?date=${date}`)
        .then((r) => r.json())
        .catch(() => null);
      if (fresh) setSlotsFor({ date, slots: fresh.slots });
      return;
    }
    const problems: string[] =
      (await res?.json().catch(() => null))?.problems ?? [];
    setMessage({
      ok: false,
      text: problems.includes("phone")
        ? "Skriv kundens telefonnummer (8 cifre)."
        : problems.includes("name")
          ? "Skriv kundens navn."
          : "Ordren blev ikke oprettet. Tjek felterne og prøv igen.",
    });
  }

  const status = message && (
    <p
      className={message.ok ? styles.success : styles.error}
      role={message.ok ? "status" : "alert"}
    >
      {message.text}
    </p>
  );

  if (step === 2 && occasion && tier) {
    return (
      <div className={styles.page}>
        <button
          type="button"
          className={styles.back}
          onClick={() => setStep(1)}
        >
          ‹ Tilbage
        </button>
        <h1>Afhentning</h1>
        <dl className={styles.facts}>
          <dt>Buket</dt>
          <dd>
            {occasion.name}, {what(tier)} · {kroner(total)}
          </dd>
          {withCard && card.trim() && (
            <>
              <dt>Tekst til kortet</dt>
              <dd>{card}</dd>
            </>
          )}
          {wish.trim() && (
            <>
              <dt>Ønske til buketten</dt>
              <dd>{wish}</dd>
            </>
          )}
        </dl>
        <form className={styles.form} onSubmit={createPhoneOrder}>
          <fieldset className={styles.field}>
            <legend className={styles.label}>Hvornår hentes den?</legend>
            <div className={styles.choices3}>
              <Choice
                name="day"
                value="today"
                checked={day === "today"}
                onChange={() => chooseDay("today")}
              >
                I dag
                <small>{shortDate(today)}</small>
              </Choice>
              <Choice
                name="day"
                value="tomorrow"
                checked={day === "tomorrow"}
                onChange={() => chooseDay("tomorrow")}
              >
                I morgen
                <small>{shortDate(addDays(today, 1))}</small>
              </Choice>
              <Choice
                name="day"
                value="other"
                checked={day === "other"}
                onChange={() => chooseDay("other")}
              >
                Anden dato
                <small>vælg dag</small>
              </Choice>
            </div>
            {day === "other" && (
              <input
                type="date"
                aria-label="Dato for afhentning"
                className={styles.input}
                min={today}
                value={otherDate}
                onChange={(e) => {
                  if (!e.target.value) return;
                  setOtherDate(e.target.value);
                  setSlotHour(null);
                }}
              />
            )}
          </fieldset>
          <fieldset className={styles.field}>
            <legend className={styles.label}>Tidspunkt</legend>
            {slots === null ? (
              <p className={styles.hint}>Henter tidspunkter…</p>
            ) : slots.length === 0 ? (
              <p className={styles.hint}>
                Der er ingen afhentning denne dag (lukket, eller dagen er gået).
              </p>
            ) : (
              <div className={styles.choices3}>
                {slots.map((s) => (
                  <Choice
                    key={s.hour}
                    name="slot"
                    value={String(s.hour)}
                    checked={slotHour === s.hour}
                    onChange={() => setSlotHour(s.hour)}
                    disabled={!s.available}
                  >
                    {s.available ? (
                      s.label
                    ) : (
                      <>
                        <s>{s.label}</s> fuldt
                      </>
                    )}
                  </Choice>
                ))}
              </div>
            )}
          </fieldset>
          <div className={styles.field}>
            <label htmlFor="kunde-navn" className={styles.label}>
              Kundens navn
            </label>
            <input
              id="kunde-navn"
              className={styles.input}
              value={name}
              onChange={(e) => setName(e.target.value)}
              autoComplete="off"
              required
            />
          </div>
          <div className={styles.field}>
            <label htmlFor="kunde-telefon" className={styles.label}>
              Telefon
            </label>
            <input
              id="kunde-telefon"
              type="tel"
              inputMode="tel"
              className={styles.input}
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              autoComplete="off"
              required
            />
          </div>
          <fieldset className={styles.field}>
            <legend className={styles.label}>Betaling</legend>
            <div className={styles.choices2}>
              <Choice
                name="paid"
                value="later"
                checked={!paid}
                onChange={() => setPaid(false)}
              >
                Ved afhentning
              </Choice>
              <Choice
                name="paid"
                value="paid"
                checked={paid}
                onChange={() => setPaid(true)}
              >
                Allerede betalt
              </Choice>
            </div>
          </fieldset>
          {status}
          <button type="submit" className={styles.primary} disabled={busy}>
            Opret og print seddel
          </button>
        </form>
      </div>
    );
  }

  return (
    <div className={styles.page}>
      <Link href="/vaerksted" className={styles.back}>
        ‹ I dag
      </Link>
      <h1>Ny ordre</h1>
      <div className={styles.form}>
        <fieldset className={styles.field}>
          <legend className="visually-hidden">Hvor kommer ordren fra?</legend>
          <div className={styles.choices2}>
            <Choice
              name="type"
              value="shop"
              checked={type === "shop"}
              onChange={() => setType("shop")}
            >
              I butikken nu
            </Choice>
            <Choice
              name="type"
              value="phone"
              checked={type === "phone"}
              onChange={() => setType("phone")}
            >
              Telefon
            </Choice>
          </div>
        </fieldset>
        <fieldset className={styles.field}>
          <legend className={styles.label}>Anledning</legend>
          <div className={styles.choices2}>
            {data.occasions.map((o) => (
              <Choice
                key={o.id}
                name="occasion"
                value={String(o.id)}
                checked={occasionId === o.id}
                onChange={() => setOccasionId(o.id)}
                disabled={o.soldOut}
              >
                {o.name}
                {o.soldOut && <small>udsolgt</small>}
              </Choice>
            ))}
          </div>
        </fieldset>
        <fieldset className={styles.field}>
          <legend className={styles.label}>Størrelse</legend>
          <div className={styles.choices3}>
            {(["lille", "mellem", "stor"] as const).map((t) => {
              const p = occasion?.tiers.find((x) => x.tier === t);
              return (
                <Choice
                  key={t}
                  name="tier"
                  value={t}
                  checked={tier === t}
                  onChange={() => setTier(t)}
                  disabled={!!occasion && !p}
                >
                  {TIER[t]}
                  {p && <small>{kroner(p.priceOere)}</small>}
                </Choice>
              );
            })}
            <Choice
              name="tier"
              value="eget"
              checked={tier === "eget"}
              onChange={() => {
                setTier("eget");
                const mellem = tierPrice("mellem");
                if (!typed && mellem) setTyped(String(mellem / 100));
              }}
              disabled={!!occasion && !tierPrice("lille")}
              wide
            >
              {TIER.eget}
              {occasion && tierPrice("lille") && (
                <small>Fra {kroner(minCustom)}</small>
              )}
            </Choice>
          </div>
        </fieldset>
        {tier === "eget" && (
          <div className={styles.field}>
            <label htmlFor="eget-beloeb" className={styles.label}>
              Beløb i kroner
            </label>
            <input
              id="eget-beloeb"
              className={styles.input}
              inputMode="numeric"
              autoComplete="off"
              maxLength={7}
              value={typed}
              aria-invalid={!!customError}
              aria-describedby="eget-beloeb-hint"
              onChange={(e) => setTyped(e.target.value)}
              onBlur={() => setTypedTouched(true)}
            />
            <p
              id="eget-beloeb-hint"
              className={customError ? styles.error : styles.hint}
            >
              {customError ?? `Mindst ${kroner(minCustom)}`}
            </p>
          </div>
        )}
        {type === "phone" && (
          <>
            {withCard ? (
              <div className={styles.field}>
                <label htmlFor="kort" className={styles.label}>
                  Tekst til kortet ({kroner(data.cardPriceOere)})
                </label>
                <textarea
                  id="kort"
                  className={styles.input}
                  rows={3}
                  maxLength={200}
                  value={card}
                  onChange={(e) => setCard(e.target.value)}
                />
              </div>
            ) : (
              <button
                type="button"
                className={styles.textLink}
                onClick={() => setWithCard(true)}
              >
                + Tilføj et kort ({kroner(data.cardPriceOere)})
              </button>
            )}
            <div className={styles.field}>
              <label htmlFor="onske" className={styles.label}>
                Ønske til buketten (valgfrit)
              </label>
              <input
                id="onske"
                className={styles.input}
                maxLength={200}
                value={wish}
                onChange={(e) => setWish(e.target.value)}
              />
            </div>
          </>
        )}
        {status}
        {type === "shop" ? (
          <button
            type="button"
            className={styles.primary}
            disabled={!ready || busy}
            onClick={registerSale}
          >
            {ready && price
              ? `Registrér salg · ${kroner(price)}`
              : "Registrér salg"}
          </button>
        ) : (
          <button
            type="button"
            className={styles.primary}
            disabled={!ready}
            onClick={() => {
              setMessage(null);
              setStep(2);
            }}
          >
            Videre
          </button>
        )}
      </div>
    </div>
  );
}
