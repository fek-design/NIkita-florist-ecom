"use client";

// The tab bar from B2 (I dag, Anledninger, Levering), plus "Mere" for Salg,
// Butiksoplysninger and Log ud: a proposal for Felix (the standard "More"
// tab on phones; Polaris allows up to five tabs). Salg is an email (E2).
import Link from "next/link";
import { usePathname } from "next/navigation";
import styles from "./admin.module.css";

const TABS = [
  { href: "/vaerksted", label: "I dag" },
  { href: "/vaerksted/anledninger", label: "Anledninger" },
  { href: "/vaerksted/levering", label: "Levering" },
  { href: "/vaerksted/mere", label: "Mere" },
];

const UNDER_MORE = ["/vaerksted/mere", "/vaerksted/butik"];

export function AdminTabs() {
  const path = usePathname();
  const active = (href: string) =>
    href === "/vaerksted"
      ? path === "/vaerksted" ||
        path.startsWith("/vaerksted/ordre") ||
        path.startsWith("/vaerksted/ny-ordre")
      : href === "/vaerksted/mere"
        ? UNDER_MORE.some((p) => path.startsWith(p))
        : path.startsWith(href);
  return (
    <nav className={styles.tabs} aria-label="Værkstedet">
      {TABS.map((t) => (
        <Link
          key={t.href}
          href={t.href}
          className={styles.tab}
          aria-current={active(t.href) ? "page" : undefined}
        >
          {t.label}
        </Link>
      ))}
    </nav>
  );
}
