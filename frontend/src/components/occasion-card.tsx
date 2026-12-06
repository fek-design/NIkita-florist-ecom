import Link from "next/link";
import { Photo } from "@/components/photo";
import { kroner } from "@/lib/format";
import type { OccasionSummary } from "@/lib/catalog";
import { standInFor } from "@/lib/stand-ins";
import styles from "./occasion-card.module.css";

/** An occasion in the grid (S1, S3): photo, name, lowest price. */
export function OccasionCard({ occasion }: { occasion: OccasionSummary }) {
  return (
    <Link href={`/anledning/${occasion.slug}`} className={styles.card}>
      <Photo
        photo={occasion.mainPhoto ?? standInFor(occasion.slug)}
        ratio={4 / 5}
        sizes="(min-width: 1024px) 264px, (max-width: 600px) 50vw, 552px"
      />
      <span className={styles.name}>{occasion.name}</span>
      <span className={styles.price}>
        {occasion.soldOut ? "Udsolgt" : `fra ${kroner(occasion.fromPriceOere)}`}
        {occasion.placeholder && (
          <span className={styles.example}> · Eksempel</span>
        )}
      </span>
    </Link>
  );
}
