"use client";

// B5 "Ret anledning" (Felix's frame; Polaris details page: fields grouped,
// one save button). Four photo slots (photo-direction, Felix 9 Dec): Mellem,
// Lille, Stor and Forside, each the photo row from the frame. A photo is
// taken or chosen on the phone and shrunk there before upload (DD-45); it is
// sent, and a removed one deleted, only when she saves, so "Gem" is the one
// moment anything changes. The same form makes a new occasion
// ("+ Ny anledning"), which starts hidden.
import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { adminFetch, refreshShop } from "@/lib/admin-api";
import {
  kronerInput,
  parseKroner,
  PHOTO_SLOTS,
  shrinkPhoto,
  SLOT_NAMES,
  TIER_NAMES,
  type AdminTier,
  type OccasionEdit,
  type PhotoSlot,
} from "@/lib/admin-occasions";
import { Switch } from "./switch";
import styles from "./admin.module.css";

const TIERS: AdminTier[] = ["lille", "mellem", "stor"];

type TierInput = { price: string; size: string };

/** One slot while she edits: its alt text, a new photo waiting for "Gem",
 * its local preview, and whether she tapped "Fjern". */
type SlotInput = {
  alt: string;
  newPhoto: Blob | null;
  preview: string | null;
  remove: boolean;
};

export function OccasionForm({
  initial,
  created = false,
}: {
  initial: OccasionEdit | null;
  /** Just made with "+ Ny anledning": say so, and that it is hidden. */
  created?: boolean;
}) {
  const router = useRouter();
  const [name, setName] = useState(initial?.name ?? "");
  const [intro, setIntro] = useState(initial?.intro ?? "");
  const [visible, setVisible] = useState(initial?.visible ?? false);
  const [isFuneral, setIsFuneral] = useState(initial?.isFuneral ?? false);
  const [tiers, setTiers] = useState<Record<AdminTier, TierInput>>(() => {
    const by = new Map(initial?.tiers.map((t) => [t.tier, t]));
    return Object.fromEntries(
      TIERS.map((t) => {
        const row = by.get(t);
        return [
          t,
          {
            price: row ? kronerInput(row.priceOere) : "",
            size: row?.sizeText ?? "",
          },
        ];
      }),
    ) as Record<AdminTier, TierInput>;
  });
  const [slots, setSlots] = useState<Record<PhotoSlot, SlotInput>>(
    () =>
      Object.fromEntries(
        PHOTO_SLOTS.map((slot) => [
          slot,
          {
            alt: initial?.photos[slot]?.alt ?? "",
            newPhoto: null,
            preview: null,
            remove: false,
          },
        ]),
      ) as Record<PhotoSlot, SlotInput>,
  );
  const [shrinking, setShrinking] = useState<PhotoSlot | null>(null);
  const [saving, setSaving] = useState(false);
  const [status, setStatus] = useState<{ ok: boolean; text: string } | null>(
    created
      ? {
          ok: true,
          text: initial?.visible
            ? "Oprettet. Den vises i shoppen nu."
            : "Oprettet. Den er skjult i shoppen, til du slår Vis i shoppen til.",
        }
      : null,
  );

  // Previews are local links to the shrunk photos; freed when replaced.
  const previews = PHOTO_SLOTS.map((slot) => slots[slot].preview).join(" ");
  useEffect(() => {
    return () => {
      for (const url of previews.split(" ")) {
        if (url) URL.revokeObjectURL(url);
      }
    };
  }, [previews]);

  const setSlot = (slot: PhotoSlot, change: Partial<SlotInput>) =>
    setSlots((all) => ({ ...all, [slot]: { ...all[slot], ...change } }));

  /** What the slot shows now: a new photo, her stored one, or nothing. */
  const shownPhoto = (slot: PhotoSlot) =>
    slots[slot].preview ??
    (slots[slot].remove ? null : (initial?.photos[slot]?.url ?? null));

  async function choosePhoto(
    slot: PhotoSlot,
    event: React.ChangeEvent<HTMLInputElement>,
  ) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    setStatus(null);
    setShrinking(slot);
    try {
      const blob = await shrinkPhoto(file);
      setSlot(slot, {
        newPhoto: blob,
        preview: URL.createObjectURL(blob),
        remove: false,
        alt:
          slots[slot].alt ||
          (name
            ? slot === "forside"
              ? `Buket: ${name}`
              : `Buket: ${name}, ${TIER_NAMES[slot].toLowerCase()}`
            : ""),
      });
    } catch {
      setStatus({
        ok: false,
        text: "Billedet kunne ikke læses. Prøv et andet, eller tag det igen.",
      });
    } finally {
      setShrinking(null);
    }
  }

  function removePhoto(slot: PhotoSlot) {
    setSlot(slot, { newPhoto: null, preview: null, remove: true, alt: "" });
  }

  async function save(event: React.FormEvent) {
    event.preventDefault();
    setStatus(null);
    const prices = TIERS.map((t) => parseKroner(tiers[t].price));
    if (prices.some((p) => p === null)) {
      setStatus({
        ok: false,
        text: "Skriv en pris i kroner for hver størrelse.",
      });
      return;
    }
    const [l, m, s] = prices as number[];
    if (!(l! < m! && m! < s!)) {
      setStatus({
        ok: false,
        text: "Priserne skal stige fra Lille til Mellem til Stor.",
      });
      return;
    }
    setSaving(true);
    const body = {
      name: name.trim(),
      intro: intro.trim(),
      visible,
      isFuneral,
      tiers: TIERS.map((t, i) => ({
        tier: t,
        priceOere: prices[i]!,
        sizeText: tiers[t].size.trim(),
      })),
      // Alt text of stored photos she keeps; a new photo brings its own.
      photoAlts: Object.fromEntries(
        PHOTO_SLOTS.filter(
          (slot) =>
            initial?.photos[slot] &&
            !slots[slot].newPhoto &&
            !slots[slot].remove,
        ).map((slot) => [slot, slots[slot].alt.trim()]),
      ),
    };
    const res = await adminFetch(
      initial ? `/vaerksted/occasions/${initial.id}` : "/vaerksted/occasions",
      { method: initial ? "PUT" : "POST", body: JSON.stringify(body) },
    ).catch(() => null);
    if (!res?.ok) {
      setSaving(false);
      setStatus({
        ok: false,
        text: "Det blev ikke gemt. Tjek navnet og priserne, og prøv igen.",
      });
      return;
    }
    const id = initial?.id ?? ((await res.json()) as { id: number }).id;

    for (const slot of PHOTO_SLOTS) {
      const input = slots[slot];
      let ok = true;
      if (input.newPhoto) {
        const alt = input.alt.trim() || `Buket: ${body.name}`;
        const upload = await adminFetch(
          `/vaerksted/occasions/${id}/photo?slot=${slot}&alt=${encodeURIComponent(alt)}`,
          {
            method: "POST",
            body: input.newPhoto,
            headers: { "content-type": "image/jpeg" },
          },
        ).catch(() => null);
        ok = Boolean(upload?.ok);
      } else if (input.remove && initial?.photos[slot]) {
        const removed = await adminFetch(
          `/vaerksted/occasions/${id}/photo/${slot}`,
          { method: "DELETE" },
        ).catch(() => null);
        ok = Boolean(removed?.ok);
      }
      if (!ok) {
        setSaving(false);
        setStatus({
          ok: false,
          text: `Teksterne er gemt, men billedet til ${SLOT_NAMES[slot]} kom ikke med. Prøv igen og tryk Gem.`,
        });
        return;
      }
      if (input.newPhoto) setSlot(slot, { newPhoto: null });
    }

    await refreshShop(["catalogue"]);
    setSaving(false);
    if (!initial) {
      // Clears the browser's copy of the list too, so "‹ Anledninger" and
      // the back button show the new one (fix, 16 Dec).
      router.refresh();
      router.replace(`/vaerksted/anledninger/${id}?ny=1`);
      return;
    }
    router.refresh();
    setStatus({ ok: true, text: "Gemt. Shoppen viser det nu." });
  }

  // "Slet anledning" (fix, 16 Dec; Polaris: a destructive action at the foot
  // of the details page, confirmed first). One that has been ordered is
  // kept for the old orders, so she is told to hide it instead.
  async function remove() {
    if (!initial) return;
    if (
      !window.confirm(
        `Slet ${initial.name}? Anledningen, dens priser og billeder forsvinder, og det kan ikke fortrydes.`,
      )
    ) {
      return;
    }
    setStatus(null);
    setSaving(true);
    const res = await adminFetch(`/vaerksted/occasions/${initial.id}`, {
      method: "DELETE",
    }).catch(() => null);
    if (!res?.ok) {
      setSaving(false);
      setStatus({
        ok: false,
        text:
          res?.status === 409
            ? `${initial.name} er bestilt før og kan ikke slettes, fordi ordrerne peger på den. Slå "Vis i shoppen" fra i stedet.`
            : "Anledningen blev ikke slettet. Prøv igen.",
      });
      return;
    }
    await refreshShop(["catalogue"]);
    // Navigate first, then refresh: the refresh then fetches the list itself,
    // not the page being left.
    router.replace("/vaerksted/anledninger");
    router.refresh();
  }

  const photoSlot = (slot: PhotoSlot) => {
    const shown = shownPhoto(slot);
    const stored = Boolean(initial?.photos[slot]) && !slots[slot].remove;
    const busy = shrinking === slot;
    return (
      <div className={styles.stack} key={slot}>
        <div className={styles.photoRow}>
          {shown ? (
            // A local preview (blob:) or her stored photo; next/image cannot
            // show a blob, and this small thumbnail needs no optimising.
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={shown}
              alt={slots[slot].alt}
              className={styles.thumb}
              width={96}
              height={120}
            />
          ) : (
            <span className={styles.thumbEmpty}>
              {slot === "mellem"
                ? "Intet foto endnu."
                : "Tom – Mellem-billedet bruges"}
            </span>
          )}
          <span className={styles.stack}>
            <span className={styles.label} id={`foto-${slot}`}>
              {SLOT_NAMES[slot]}
            </span>
            <label className={styles.compact} aria-busy={busy}>
              {busy
                ? "Gør billedet klar …"
                : shown
                  ? "Skift foto"
                  : "Tag eller vælg foto"}
              <input
                type="file"
                accept="image/*"
                className={styles.fileInput}
                aria-describedby={`foto-${slot}`}
                onChange={(event) => choosePhoto(slot, event)}
                disabled={shrinking !== null || saving}
              />
            </label>
            {(stored || slots[slot].newPhoto) && (
              <button
                type="button"
                className={styles.compact}
                onClick={() => removePhoto(slot)}
                disabled={saving}
              >
                Fjern
              </button>
            )}
          </span>
        </div>
        {shown && (
          <div className={styles.field}>
            <label htmlFor={`alt-${slot}`} className={styles.label}>
              Hvad viser billedet?
            </label>
            <input
              id={`alt-${slot}`}
              className={styles.input}
              value={slots[slot].alt}
              maxLength={200}
              onChange={(e) => setSlot(slot, { alt: e.target.value })}
              aria-describedby="alt-hint"
            />
          </div>
        )}
      </div>
    );
  };

  const tierField = (t: AdminTier) => (
    <div className={styles.tierRow} key={t}>
      <span className={styles.tierName} id={`t-${t}`}>
        {TIER_NAMES[t]}
      </span>
      <span className={styles.priceBox}>
        <input
          className={styles.input}
          inputMode="decimal"
          aria-labelledby={`t-${t} p-${t}`}
          value={tiers[t].price}
          onChange={(e) =>
            setTiers((all) => ({
              ...all,
              [t]: { ...all[t], price: e.target.value },
            }))
          }
          required
        />
        <span className={styles.priceUnit} id={`p-${t}`}>
          kr.
        </span>
      </span>
      <input
        className={styles.input}
        aria-label={`Størrelse, ${TIER_NAMES[t]}`}
        placeholder="ca. 35 cm høj"
        value={tiers[t].size}
        onChange={(e) =>
          setTiers((all) => ({
            ...all,
            [t]: { ...all[t], size: e.target.value },
          }))
        }
      />
    </div>
  );

  return (
    <div className={styles.page}>
      <Link href="/vaerksted/anledninger" className={styles.back}>
        ‹ Anledninger
      </Link>
      <h1>{initial ? `Ret: ${initial.name}` : "Ny anledning"}</h1>

      <form className={styles.form} onSubmit={save}>
        <fieldset className={styles.field}>
          <legend className={styles.label}>Billeder</legend>
          <p className={styles.hint}>
            Mellem er billedet i oversigten. Mangler et billede, bruger shoppen
            Mellem-billedet.
          </p>
          <div className={styles.stack}>{PHOTO_SLOTS.map(photoSlot)}</div>
          <p id="alt-hint" className={styles.hint}>
            &quot;Hvad viser billedet?&quot; læses op for blinde og svagtseende,
            fx &quot;Buket med hvide roser og eucalyptus&quot;.
          </p>
        </fieldset>

        <div className={styles.field}>
          <label htmlFor="navn" className={styles.label}>
            Navn
          </label>
          <input
            id="navn"
            className={styles.input}
            value={name}
            maxLength={60}
            onChange={(e) => setName(e.target.value)}
            required
          />
        </div>
        <div className={styles.field}>
          <label htmlFor="intro" className={styles.label}>
            Kort tekst
          </label>
          <textarea
            id="intro"
            className={styles.input}
            rows={3}
            maxLength={300}
            value={intro}
            onChange={(e) => setIntro(e.target.value)}
          />
        </div>

        <fieldset className={styles.field}>
          <legend className={styles.label}>
            Størrelser og priser (inkl. moms)
          </legend>
          <div className={styles.stack}>{TIERS.map(tierField)}</div>
        </fieldset>

        <div className={styles.switchRow}>
          <span className={styles.label} id="vis">
            Vis i shoppen
          </span>
          <Switch
            checked={visible}
            label="Vis i shoppen"
            onChange={setVisible}
          />
        </div>
        <div className={styles.switchRow}>
          <span className={styles.orderText}>
            <span className={styles.label}>Tæller som bisættelse</span>
            <span className={styles.hint}>
              Leveringer tæller med i grænsen for bisættelser, ikke de
              almindelige.
            </span>
          </span>
          <Switch
            checked={isFuneral}
            label="Tæller som bisættelse"
            onChange={setIsFuneral}
          />
        </div>

        {status && (
          <p
            className={status.ok ? styles.success : styles.error}
            role={status.ok ? "status" : "alert"}
          >
            {status.text}
          </p>
        )}
        <button
          type="submit"
          className={styles.primary}
          disabled={saving || shrinking !== null}
        >
          {saving ? "Gemmer …" : "Gem"}
        </button>
      </form>

      {initial && (
        <div className={styles.dangerZone}>
          <button
            type="button"
            className={styles.compact}
            onClick={remove}
            disabled={saving}
          >
            Slet anledning
          </button>
          <p className={styles.hint}>
            Kun en anledning, der aldrig er bestilt. Ellers slå &quot;Vis i
            shoppen&quot; fra.
          </p>
        </div>
      )}
    </div>
  );
}
