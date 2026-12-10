"use client";

// B6 "Levering og kapacitet" (Felix's frame; Polaris settings page: grouped
// fields, one save). Everything here is sent together with "Gem", so a
// half-made change never reaches the shop. B6's single "Ordrer pr. dag" is
// three limits since DD-43: ordinary deliveries, funeral deliveries, pickups
// per hour.
import { useState } from "react";
import { adminFetch, refreshShop } from "@/lib/admin-api";
import { kronerInput, parseKroner } from "@/lib/admin-occasions";
import {
  closedRanges,
  datesBetween,
  rangeText,
  WEEKDAYS,
  type SavedSettings,
  type Settings,
  type WeekdayKey,
} from "@/lib/admin-settings";
import { danishToday } from "@/lib/dates";
import { Switch } from "./switch";
import styles from "./admin.module.css";

/** Postcodes shown before "+ N flere" (B6 draws four). */
const SHOWN = 4;

export function SettingsForm({ initial }: { initial: Settings }) {
  const [fee, setFee] = useState(kronerInput(initial.deliveryFeeOere));
  const [card, setCard] = useState(kronerInput(initial.cardPriceOere));
  const [customAmount, setCustomAmount] = useState(initial.customAmountEnabled);
  const [cutoff, setCutoff] = useState(initial.sameDayCutoff);
  const [sameDay, setSameDay] = useState(initial.sameDayCutoff !== "00:00");
  const [nextDay, setNextDay] = useState(initial.nextDayCutoff ?? "18:00");
  const [limits, setLimits] = useState({
    deliveriesPerDay: String(initial.deliveriesPerDay),
    funeralsPerDay: String(initial.funeralsPerDay),
    pickupsPerSlot: String(initial.pickupsPerSlot),
  });
  const [weekdays, setWeekdays] = useState(new Set(initial.deliveryWeekdays));
  const [hours, setHours] = useState(initial.openingHours);
  const [postcodes, setPostcodes] = useState(initial.postcodes);
  const [allPostcodes, setAllPostcodes] = useState(false);
  const [newCode, setNewCode] = useState<{
    postcode: string;
    town: string;
  } | null>(null);
  const [closed, setClosed] = useState(initial.closedDates);
  const [newClosed, setNewClosed] = useState<{
    from: string;
    to: string;
  } | null>(null);
  const [saving, setSaving] = useState(false);
  const [status, setStatus] = useState<{ ok: boolean; text: string } | null>(
    null,
  );
  const today = danishToday();

  function setHour(key: WeekdayKey, index: 0 | 1, value: string) {
    setHours((all) => {
      const span: [string, string] = [...(all[key] ?? ["", ""])] as [
        string,
        string,
      ];
      span[index] = value;
      return { ...all, [key]: span };
    });
  }

  function addPostcode() {
    if (!newCode) return;
    const postcode = newCode.postcode.trim();
    const town = newCode.town.trim();
    if (!/^\d{4}$/.test(postcode) || !town) {
      setStatus({
        ok: false,
        text: "Skriv et postnummer med 4 cifre og byen.",
      });
      return;
    }
    if (postcodes.some((p) => p.postcode === postcode)) {
      setStatus({ ok: false, text: `${postcode} er der allerede.` });
      return;
    }
    setStatus(null);
    setPostcodes((all) =>
      [...all, { postcode, town }].sort((a, b) =>
        a.postcode.localeCompare(b.postcode),
      ),
    );
    setNewCode(null);
  }

  function addClosed() {
    if (!newClosed?.from) return;
    const to = newClosed.to || newClosed.from;
    if (newClosed.from < today || to < newClosed.from) {
      setStatus({
        ok: false,
        text: "Vælg en dag fra i dag og frem, og en slutdag efter startdagen.",
      });
      return;
    }
    setStatus(null);
    const known = new Set(closed.map((c) => c.date));
    const added = datesBetween(newClosed.from, to)
      .filter((d) => !known.has(d))
      .map((date) => ({ date, reason: "" }));
    setClosed((all) =>
      [...all, ...added].sort((a, b) => a.date.localeCompare(b.date)),
    );
    setNewClosed(null);
  }

  async function save(event: React.FormEvent) {
    event.preventDefault();
    setStatus(null);
    const deliveryFeeOere = fee.trim() === "0" ? 0 : parseKroner(fee);
    const cardPriceOere = card.trim() === "0" ? 0 : parseKroner(card);
    const numbers = Object.values(limits).map((v) => Number(v));
    if (deliveryFeeOere === null || cardPriceOere === null) {
      setStatus({ ok: false, text: "Skriv gebyret og kortets pris i kroner." });
      return;
    }
    if (numbers.some((n) => !Number.isInteger(n) || n < 1)) {
      setStatus({ ok: false, text: "Grænserne skal være hele tal fra 1." });
      return;
    }
    if (weekdays.size === 0) {
      setStatus({ ok: false, text: "Vælg mindst én leveringsdag." });
      return;
    }
    // A day with both times is open; a day left empty is closed.
    const openingHours: Settings["openingHours"] = {};
    for (const { key, long } of WEEKDAYS) {
      const [from = "", to = ""] = hours[key] ?? [];
      if (!from && !to) continue;
      if (!from || !to || from >= to) {
        setStatus({
          ok: false,
          text: `${long}: skriv både åbner og lukker, og lukketiden efter åbningstiden.`,
        });
        return;
      }
      openingHours[key] = [from, to];
    }
    setSaving(true);
    const body: Settings = {
      deliveryFeeOere,
      cardPriceOere,
      customAmountEnabled: customAmount,
      sameDayCutoff: sameDay ? cutoff : "00:00",
      nextDayCutoff: sameDay ? null : nextDay,
      deliveryWeekdays: [...weekdays].sort((a, b) => a - b),
      openingHours,
      deliveriesPerDay: Number(limits.deliveriesPerDay),
      funeralsPerDay: Number(limits.funeralsPerDay),
      pickupsPerSlot: Number(limits.pickupsPerSlot),
      postcodes,
      closedDates: closed,
    };
    const res = await adminFetch("/vaerksted/settings", {
      method: "PUT",
      body: JSON.stringify(body),
    }).catch(() => null);
    setSaving(false);
    if (!res?.ok) {
      setStatus({
        ok: false,
        text: "Det blev ikke gemt. Tjek felterne og prøv igen.",
      });
      return;
    }
    const saved = (await res.json()) as SavedSettings;
    await refreshShop(["catalogue"]);
    const warn = saved.ordersOnClosedDays
      .map(
        (d) =>
          `${d.count} ${d.count === 1 ? "ordre" : "ordrer"} ${rangeText({ from: d.date, to: d.date, dates: [] }).toLowerCase()}`,
      )
      .join(", ");
    setStatus({
      ok: !warn,
      text: warn
        ? `Gemt. Bemærk: der er ${warn}, som du har lukket. Ordrerne er ikke aflyst; ring til kunderne.`
        : "Gemt. Shoppen viser det nu.",
    });
  }

  const priceField = (
    id: string,
    label: string,
    value: string,
    set: (v: string) => void,
    hint?: string,
  ) => (
    <div className={styles.field}>
      <label htmlFor={id} className={styles.label}>
        {label}
      </label>
      <span className={styles.priceBox}>
        <input
          id={id}
          className={styles.input}
          inputMode="decimal"
          value={value}
          onChange={(e) => set(e.target.value)}
          aria-describedby={hint ? `${id}-hint` : undefined}
          required
        />
        <span className={styles.priceUnit}>kr.</span>
      </span>
      {hint && (
        <p id={`${id}-hint`} className={styles.hint}>
          {hint}
        </p>
      )}
    </div>
  );

  const limitField = (
    key: keyof typeof limits,
    label: string,
    hint: string,
  ) => (
    <div className={styles.field}>
      <label htmlFor={key} className={styles.label}>
        {label}
      </label>
      <input
        id={key}
        className={styles.input}
        inputMode="numeric"
        value={limits[key]}
        onChange={(e) =>
          setLimits((all) => ({
            ...all,
            [key]: e.target.value.replace(/\D/g, ""),
          }))
        }
        aria-describedby={`${key}-hint`}
        required
      />
      <p id={`${key}-hint`} className={styles.hint}>
        {hint}
      </p>
    </div>
  );

  const shownPostcodes = allPostcodes ? postcodes : postcodes.slice(0, SHOWN);
  const ranges = closedRanges(closed.map((c) => c.date));

  return (
    <div className={styles.page}>
      <h1>Levering</h1>
      <form className={styles.form} onSubmit={save}>
        {priceField("gebyr", "Leveringsgebyr (inkl. moms)", fee, setFee)}
        {priceField(
          "kort",
          "Kort til buketten (inkl. moms)",
          card,
          setCard,
          "Prisen for et kort med hilsen. 0 kr. gør kortet gratis.",
        )}
        {/* Change custom-amount: the webshop's "Eget beløb" (lo-fi screen 6,
            "Kunden må skrive eget beløb"). The till always has it. Placement
            next to the card price is a proposal for Felix. */}
        <div className={styles.switchRow}>
          <span className={styles.orderText}>
            <span className={styles.label}>Eget beløb i shoppen</span>
            <span className={styles.hint}>
              {customAmount
                ? "Kunder kan skrive deres eget beløb, fra anledningens Lille-pris op til 5.000 kr."
                : "Slået fra: kunder vælger Lille, Mellem eller Stor. I kassen kan du stadig vælge eget beløb."}
            </span>
          </span>
          <Switch
            checked={customAmount}
            label="Eget beløb i shoppen"
            onChange={setCustomAmount}
          />
        </div>
        {/* No same-day ordering is stored as a cut-off of 00:00 (owner,
            27 Nov; migration 0008); a switch says so in words instead. */}
        <div className={styles.switchRow}>
          <span className={styles.orderText}>
            <span className={styles.label}>Levering samme dag</span>
            <span className={styles.hint}>
              {sameDay
                ? "Kunder kan bestille til i dag indtil klokkeslættet herunder."
                : "Slået fra: kunder kan tidligst bestille til i morgen."}
            </span>
          </span>
          <Switch
            checked={sameDay}
            label="Levering samme dag"
            onChange={(on) => {
              setSameDay(on);
              if (on && cutoff === "00:00") setCutoff("12:00");
            }}
          />
        </div>
        {!sameDay && (
          <div className={styles.field}>
            <label htmlFor="dagen-foer" className={styles.label}>
              Bestil senest kl. (dagen før)
            </label>
            <input
              id="dagen-foer"
              type="time"
              className={styles.input}
              value={nextDay}
              onChange={(e) => setNextDay(e.target.value)}
              aria-describedby="dagen-foer-hint"
              required
            />
            <p id="dagen-foer-hint" className={styles.hint}>
              Bestillinger efter dette klokkeslæt kan tidligst få blomster i
              overmorgen, så nattens ordrer ikke er til næste morgen.
            </p>
          </div>
        )}
        {sameDay && (
          <div className={styles.field}>
            <label htmlFor="senest" className={styles.label}>
              Bestil senest kl. (levering samme dag)
            </label>
            <input
              id="senest"
              type="time"
              className={styles.input}
              value={cutoff}
              onChange={(e) => setCutoff(e.target.value)}
              required
            />
          </div>
        )}

        {limitField(
          "deliveriesPerDay",
          "Leveringer pr. dag (højst)",
          "Almindelige leveringer. Afhentninger tæller ikke med.",
        )}
        {limitField(
          "funeralsPerDay",
          "Bisættelser pr. dag (højst)",
          "Leveringer til bisættelse tælles for sig, ud over de almindelige.",
        )}
        {limitField(
          "pickupsPerSlot",
          "Afhentninger pr. time (højst)",
          "Så mange buketter kan du have klar til hver hele time.",
        )}

        <fieldset className={styles.field}>
          <legend className={styles.label}>Leveringsdage</legend>
          <div className={styles.weekdays}>
            {WEEKDAYS.map((d) => (
              <label key={d.iso} className={styles.weekday}>
                <input
                  type="checkbox"
                  checked={weekdays.has(d.iso)}
                  aria-label={d.long}
                  onChange={(e) =>
                    setWeekdays((all) => {
                      const next = new Set(all);
                      if (e.target.checked) next.add(d.iso);
                      else next.delete(d.iso);
                      return next;
                    })
                  }
                />
                <span aria-hidden="true">{d.short}</span>
              </label>
            ))}
          </div>
        </fieldset>

        <fieldset className={styles.field}>
          <legend className={styles.label}>Åbningstider i butikken</legend>
          <p className={styles.hint}>
            Står på forsiden, og afhentning kan vælges i åbningstiden. Tomme
            felter: lukket den dag.
          </p>
          {WEEKDAYS.map(({ key, long }) => (
            <div key={key} className={styles.hoursRow}>
              <span id={`aab-${key}`}>{long}</span>
              <input
                type="time"
                className={styles.input}
                aria-label={`${long} åbner`}
                value={hours[key]?.[0] ?? ""}
                onChange={(e) => setHour(key, 0, e.target.value)}
              />
              <input
                type="time"
                className={styles.input}
                aria-label={`${long} lukker`}
                value={hours[key]?.[1] ?? ""}
                onChange={(e) => setHour(key, 1, e.target.value)}
              />
            </div>
          ))}
        </fieldset>

        <fieldset className={styles.field}>
          <legend className={styles.label}>
            Postnumre vi leverer til ({postcodes.length})
          </legend>
          <ul className={styles.chips}>
            {shownPostcodes.map((p) => (
              <li key={p.postcode} className={styles.chip}>
                {p.postcode} {p.town}
                {allPostcodes && (
                  <button
                    type="button"
                    className={styles.chipRemove}
                    aria-label={`Fjern ${p.postcode} ${p.town}`}
                    onClick={() =>
                      setPostcodes((all) =>
                        all.filter((x) => x.postcode !== p.postcode),
                      )
                    }
                  >
                    ×
                  </button>
                )}
              </li>
            ))}
            {postcodes.length > SHOWN && (
              <li>
                <button
                  type="button"
                  className={styles.chipAction}
                  aria-expanded={allPostcodes}
                  onClick={() => setAllPostcodes((a) => !a)}
                >
                  {allPostcodes
                    ? "Vis færre"
                    : `+ ${postcodes.length - SHOWN} flere`}
                </button>
              </li>
            )}
            {!newCode && (
              <li>
                <button
                  type="button"
                  className={styles.chipAction}
                  onClick={() => setNewCode({ postcode: "", town: "" })}
                >
                  + Tilføj
                </button>
              </li>
            )}
          </ul>
          {allPostcodes && (
            <p className={styles.hint}>Tryk × for at fjerne et postnummer.</p>
          )}
          {newCode && (
            <div className={styles.addRow}>
              <input
                className={styles.input}
                inputMode="numeric"
                maxLength={4}
                placeholder="4300"
                aria-label="Postnummer"
                value={newCode.postcode}
                onChange={(e) =>
                  setNewCode({
                    ...newCode,
                    postcode: e.target.value.replace(/\D/g, ""),
                  })
                }
              />
              <input
                className={styles.input}
                placeholder="Holbæk"
                aria-label="By"
                value={newCode.town}
                onChange={(e) =>
                  setNewCode({ ...newCode, town: e.target.value })
                }
              />
              <button
                type="button"
                className={styles.compact}
                onClick={addPostcode}
              >
                Tilføj
              </button>
            </div>
          )}
        </fieldset>

        <fieldset className={styles.field}>
          <legend className={styles.label}>Lukkede dage</legend>
          {ranges.length === 0 && (
            <p className={styles.hint}>Ingen lukkede dage.</p>
          )}
          <ul className={styles.closedList}>
            {ranges.map((r) => (
              <li key={r.from} className={styles.closedRow}>
                <span>{rangeText(r)}</span>
                <button
                  type="button"
                  className={styles.textLink}
                  aria-label={`Fjern ${rangeText(r)}`}
                  onClick={() =>
                    setClosed((all) =>
                      all.filter((c) => !r.dates.includes(c.date)),
                    )
                  }
                >
                  Fjern
                </button>
              </li>
            ))}
          </ul>
          {newClosed ? (
            <div className={styles.addRow}>
              <label className={styles.stack}>
                <span className={styles.hint}>Fra</span>
                <input
                  type="date"
                  className={styles.input}
                  min={today}
                  value={newClosed.from}
                  onChange={(e) =>
                    setNewClosed({ ...newClosed, from: e.target.value })
                  }
                />
              </label>
              <label className={styles.stack}>
                <span className={styles.hint}>Til (valgfri)</span>
                <input
                  type="date"
                  className={styles.input}
                  min={newClosed.from || today}
                  value={newClosed.to}
                  onChange={(e) =>
                    setNewClosed({ ...newClosed, to: e.target.value })
                  }
                />
              </label>
              <button
                type="button"
                className={styles.compact}
                onClick={addClosed}
              >
                Tilføj
              </button>
            </div>
          ) : (
            <button
              type="button"
              className={styles.textLink}
              onClick={() => setNewClosed({ from: "", to: "" })}
            >
              + Tilføj lukket dag
            </button>
          )}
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
          {saving ? "Gemmer …" : "Gem"}
        </button>
      </form>
    </div>
  );
}
