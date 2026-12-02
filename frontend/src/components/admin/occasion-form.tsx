"use client";

// B5 "Ret anledning" (Felix's frame; Polaris details page: fields grouped,
// one save button). The photo is taken or chosen on the phone and shrunk
// there before upload (DD-45); it is sent only when she saves, so "Gem" is
// the one moment anything changes. The same form makes a new occasion
// ("+ Ny anledning"), which starts hidden.
import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { adminFetch, refreshShop } from "@/lib/admin-api";
import {
  kronerInput,
  parseKroner,
  shrinkPhoto,
  TIER_NAMES,
  type AdminTier,
  type OccasionEdit,
} from "@/lib/admin-occasions";
import { Switch } from "./switch";
import styles from "./admin.module.css";

const TIERS: AdminTier[] = ["lille", "mellem", "stor"];

type TierInput = { price: string; size: string };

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
  const [photoAlt, setPhotoAlt] = useState(initial?.photo?.alt ?? "");
  const [newPhoto, setNewPhoto] = useState<Blob | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [shrinking, setShrinking] = useState(false);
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

  // The preview is a local link to the shrunk photo; freed when replaced.
  useEffect(() => {
    return () => {
      if (preview) URL.revokeObjectURL(preview);
    };
  }, [preview]);

  const shownPhoto = preview ?? initial?.photo?.url ?? null;
  const hasPhoto = shownPhoto !== null;

  async function choosePhoto(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    setStatus(null);
    setShrinking(true);
    try {
      const blob = await shrinkPhoto(file);
      setNewPhoto(blob);
      setPreview(URL.createObjectURL(blob));
      if (!photoAlt) setPhotoAlt(name ? `Buket: ${name}` : "");
    } catch {
      setStatus({
        ok: false,
        text: "Billedet kunne ikke læses. Prøv et andet, eller tag det igen.",
      });
    } finally {
      setShrinking(false);
    }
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
      ...(initial?.photo && !newPhoto ? { photoAlt: photoAlt.trim() } : {}),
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

    if (newPhoto) {
      const alt = photoAlt.trim() || `Buket: ${body.name}`;
      const upload = await adminFetch(
        `/vaerksted/occasions/${id}/photo?alt=${encodeURIComponent(alt)}`,
        {
          method: "POST",
          body: newPhoto,
          headers: { "content-type": "image/jpeg" },
        },
      ).catch(() => null);
      if (!upload?.ok) {
        setSaving(false);
        setStatus({
          ok: false,
          text: "Teksterne er gemt, men billedet kom ikke med. Vælg det igen og tryk Gem.",
        });
        return;
      }
      setNewPhoto(null);
    }

    await refreshShop(["catalogue"]);
    setSaving(false);
    if (!initial) {
      router.replace(`/vaerksted/anledninger/${id}?ny=1`);
      return;
    }
    router.refresh();
    setStatus({ ok: true, text: "Gemt. Shoppen viser det nu." });
  }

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
        <div className={styles.photoRow}>
          {hasPhoto ? (
            // A local preview (blob:) or her stored photo; next/image cannot
            // show a blob, and this small thumbnail needs no optimising.
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={shownPhoto}
              alt={photoAlt}
              className={styles.thumb}
              width={96}
              height={120}
            />
          ) : (
            <span className={styles.thumbEmpty}>
              Intet foto endnu. Shoppen viser et eksempel.
            </span>
          )}
          <label className={styles.compact} aria-busy={shrinking}>
            {shrinking ? "Gør billedet klar …" : "Tag eller vælg foto"}
            <input
              type="file"
              accept="image/*"
              className={styles.fileInput}
              onChange={choosePhoto}
              disabled={shrinking || saving}
            />
          </label>
        </div>
        {hasPhoto && (
          <div className={styles.field}>
            <label htmlFor="alt" className={styles.label}>
              Hvad viser billedet?
            </label>
            <input
              id="alt"
              className={styles.input}
              value={photoAlt}
              maxLength={200}
              onChange={(e) => setPhotoAlt(e.target.value)}
              aria-describedby="alt-hint"
            />
            <p id="alt-hint" className={styles.hint}>
              Læses op for blinde og svagtseende, fx &quot;Buket med hvide roser
              og eucalyptus&quot;.
            </p>
          </div>
        )}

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
          disabled={saving || shrinking}
        >
          {saving ? "Gemmer …" : "Gem"}
        </button>
      </form>
    </div>
  );
}
