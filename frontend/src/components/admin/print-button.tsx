"use client";

// "Print sedlen igen" / "Print sedler": on the shop's Star printer as copies
// marked KOPI when it is connected (DD-42); otherwise the slip page loads in
// a hidden frame and the device's print dialog opens on it, so AirPrint or a
// PC printer can take it (order-printing: the fallback).
import { useState } from "react";
import { adminFetch } from "@/lib/admin-api";
import styles from "./admin.module.css";

export function PrintButton({
  href,
  queue,
  label,
  description,
  compact = false,
}: {
  /** The slip page for the print dialog. */
  href: string;
  /** The back-office route that sends copies to the printer. */
  queue: string;
  label: string;
  /** For screen readers when the label alone is not enough ("Print sedler for …"). */
  description?: string;
  compact?: boolean;
}) {
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState<string | null>(null);

  async function print() {
    setBusy(true);
    setSent(null);
    const res = await adminFetch(queue, { method: "POST" }).catch(() => null);
    if (res?.ok) {
      const { queued } = (await res.json()) as { queued: number };
      setSent(
        queued === 1
          ? "Sendt til printeren."
          : `${queued} sedler sendt til printeren.`,
      );
      setBusy(false);
      return;
    }
    openDialog();
  }

  function openDialog() {
    const frame = document.createElement("iframe");
    frame.title = description ?? label;
    frame.style.cssText =
      "position:fixed;right:0;bottom:0;width:0;height:0;border:0";
    frame.src = href;
    frame.onload = () => {
      frame.contentWindow?.focus();
      frame.contentWindow?.print();
      setBusy(false);
      setTimeout(() => frame.remove(), 60_000);
    };
    document.body.appendChild(frame);
  }

  return (
    <>
      <button
        type="button"
        className={compact ? styles.compact : styles.secondary}
        aria-label={description}
        onClick={print}
        disabled={busy}
      >
        {label}
      </button>
      {sent && (
        <p className={styles.success} role="status">
          {sent}
        </p>
      )}
    </>
  );
}
