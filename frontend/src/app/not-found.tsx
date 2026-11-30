import Link from "next/link";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import styles from "./not-found.module.css";

export default function NotFound() {
  // Outside every route group, so it carries the shop's frame itself.
  return (
    <>
      <SiteHeader />
      <main id="indhold">
        <div className={styles.page}>
          <h1>Siden findes ikke</h1>
          <p>Måske er linket gammelt, eller der er en stavefejl i adressen.</p>
          <Link href="/anledninger" className={styles.button}>
            Se alle anledninger
          </Link>
          <Link href="/">Til forsiden</Link>
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
