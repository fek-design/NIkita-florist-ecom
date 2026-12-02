import Link from "next/link";
import { SignOut } from "@/components/admin/sign-out";
import styles from "@/components/admin/admin.module.css";

/** "Mere": what does not need a tab of its own (proposal for Felix). */
export default function More() {
  return (
    <div className={styles.page}>
      <h1>Mere</h1>
      <ul className={styles.list}>
        <li>
          <Link href="/vaerksted/butik" className={styles.row}>
            Butiksoplysninger
          </Link>
        </li>
      </ul>
      {/* Sales come by email on the 1st (E2, v2 replaced the B7 screen);
          said here so she does not look for them (proposal, DD-54). */}
      <p className={styles.hint}>
        Salget for måneden får du på mail den 1. i næste måned.
      </p>
      <SignOut />
    </div>
  );
}
