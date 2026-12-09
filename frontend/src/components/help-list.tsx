"use client";

// The help page's questions with a field that narrows them as the visitor
// types (change legal-and-help-pages; Felix, 5 Dec: everyday users cannot be
// counted on to know Ctrl+F, and phones have none). Server-rendered with
// every question; the field appears only once scripts run, so without them
// the whole list is there. A filter, not a search engine: on a site with
// fifteen questions a results page would mostly say "0 results" (NN/g).
import Link from "next/link";
import { useState, useSyncExternalStore } from "react";
import { filterQuestions, TOPICS, type HelpQuestion } from "@/lib/help";
import styles from "./help-list.module.css";

const noSubscription = () => () => {};

function Question({ q, open }: { q: HelpQuestion; open: boolean }) {
  return (
    <details className={styles.question} open={open}>
      <summary>{q.question}</summary>
      <div className={styles.answer}>
        <p>{q.answer}</p>
        {q.link && (
          <p>
            <Link href={q.link.href}>Læs mere: {q.link.label}</Link>
          </p>
        )}
      </div>
    </details>
  );
}

export function HelpList({
  questions,
  phone,
  phoneHref,
}: {
  questions: HelpQuestion[];
  phone: string;
  phoneHref: string;
}) {
  // False on the server and in the first render, true once scripts run.
  const ready = useSyncExternalStore(
    noSubscription,
    () => true,
    () => false,
  );
  const [query, setQuery] = useState("");

  const filtering = query.trim() !== "";
  const matches = filterQuestions(questions, query);
  const top = questions.filter((q) => q.top);

  return (
    <div className={styles.list}>
      <div className={styles.field} hidden={!ready}>
        <label htmlFor="hjaelp-filter" className={styles.label}>
          Søg i spørgsmålene
        </label>
        <input
          id="hjaelp-filter"
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Fx levering, betaling eller fortryde"
          autoComplete="off"
          enterKeyHint="search"
        />
        <p className="visually-hidden" aria-live="polite">
          {filtering
            ? matches.length === 1
              ? "1 spørgsmål passer"
              : `${matches.length} spørgsmål passer`
            : ""}
        </p>
      </div>

      {filtering ? (
        matches.length > 0 ? (
          <section aria-label="Spørgsmål, der passer">
            {matches.map((q) => (
              <Question key={q.id} q={q} open />
            ))}
          </section>
        ) : (
          <div className={styles.none} role="status">
            <p>Ingen spørgsmål passer på „{query.trim()}“.</p>
            <p>
              Prøv et andet ord, eller ring til Nikita på{" "}
              <a href={phoneHref}>{phone}</a>.
            </p>
          </div>
        )
      ) : (
        <>
          <section aria-labelledby="mest-spurgt" className={styles.group}>
            <h2 id="mest-spurgt">Mest spurgt</h2>
            {/* Only the first answer open (V0.4 frame S11, a proposal Felix
                approved on 6 Dec): it shows that the rows open, and the four
                top questions still fit on one phone screen. */}
            {top.map((q, i) => (
              <Question key={q.id} q={q} open={i === 0} />
            ))}
          </section>
          {TOPICS.map((t) => {
            const rest = questions.filter((q) => q.topic === t.id && !q.top);
            if (rest.length === 0) return null;
            return (
              <section
                key={t.id}
                aria-labelledby={`emne-${t.id}`}
                className={styles.group}
              >
                <h2 id={`emne-${t.id}`}>{t.title}</h2>
                {rest.map((q) => (
                  <Question key={q.id} q={q} open={false} />
                ))}
              </section>
            );
          })}
        </>
      )}
    </div>
  );
}
