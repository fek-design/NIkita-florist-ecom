"use client";

// B4/B5's switch: on is Ink with the knob right, off is Linen with a Sand
// edge and the knob left, 51 × 31 inside a 44 px target (Felix's frames,
// the iOS switch). A button with role "switch", so a screen reader says
// "on" or "off" and the label says what it switches.
import styles from "./admin.module.css";

export function Switch({
  checked,
  onChange,
  label,
  disabled = false,
}: {
  checked: boolean;
  onChange: (next: boolean) => void;
  /** Read aloud, e.g. "Vis Fødselsdag i shoppen". */
  label: string;
  disabled?: boolean;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      className={styles.switch}
      disabled={disabled}
      onClick={() => onChange(!checked)}
    >
      <span className={styles.switchTrack}>
        <span className={styles.switchKnob} />
      </span>
    </button>
  );
}
