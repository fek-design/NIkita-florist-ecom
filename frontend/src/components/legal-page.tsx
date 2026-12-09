// The two legal documents (Felix, 5 Dec, option 1; change
// legal-and-help-pages): page heading, the date they apply from, "Det
// vigtigste" on Linen (the "På forsiden nu" panel's pattern, DD-52), a
// contents list with jump links, then the sections. Type by role (DD-50):
// page heading, section headings, body; the date is meta. Jump targets land
// below the sticky navbar through the global scroll margin (DD-27).
import type { ReactNode } from "react";
import styles from "./legal-page.module.css";

export type LegalSection = { id: string; title: string; body: ReactNode };

export function LegalPage({
  title,
  validFrom,
  summary,
  sections,
}: {
  title: string;
  validFrom: string;
  summary: ReactNode[];
  sections: LegalSection[];
}) {
  return (
    <article className={styles.page}>
      <header className={styles.header}>
        <h1>{title}</h1>
        <p className={styles.validFrom}>Gælder fra {validFrom}</p>
      </header>

      <section className={styles.summary} aria-labelledby="det-vigtigste">
        <h2 id="det-vigtigste" className={styles.summaryTitle}>
          Det vigtigste
        </h2>
        <ul>
          {summary.map((item, i) => (
            <li key={i}>{item}</li>
          ))}
        </ul>
      </section>

      <nav className={styles.contents} aria-labelledby="indhold-titel">
        <h2 id="indhold-titel" className={styles.contentsTitle}>
          Indhold
        </h2>
        <ol>
          {/* Numbered in the text, as in frames S9 and S10, so a number
              in a link matches the number on its section. */}
          {sections.map((s, i) => (
            <li key={s.id}>
              <a href={`#${s.id}`}>
                {i + 1}. {s.title}
              </a>
            </li>
          ))}
        </ol>
      </nav>

      {sections.map((s, i) => (
        <section key={s.id} className={styles.section} aria-labelledby={s.id}>
          <h2 id={s.id}>
            {i + 1}. {s.title}
          </h2>
          {s.body}
        </section>
      ))}
    </article>
  );
}
