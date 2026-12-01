"use client";

// "Print sedlen igen" / "Print dagens sedler igen" without a printer of its
// own (DD-42 fallback): the slip page loads in a hidden frame and the
// device's print dialog opens on it, so AirPrint or a PC printer can take it.
// When the Star printer is in (task group 5), this queues the job instead.
import { useState } from "react";
import styles from "./admin.module.css";

export function PrintButton({
  href,
  label,
  description,
  compact = false,
}: {
  href: string;
  label: string;
  /** For screen readers when the label alone is not enough ("Print sedler for …"). */
  description?: string;
  compact?: boolean;
}) {
  const [busy, setBusy] = useState(false);

  function print() {
    setBusy(true);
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
    <button
      type="button"
      className={compact ? styles.compact : styles.secondary}
      aria-label={description}
      onClick={print}
      disabled={busy}
    >
      {label}
    </button>
  );
}
