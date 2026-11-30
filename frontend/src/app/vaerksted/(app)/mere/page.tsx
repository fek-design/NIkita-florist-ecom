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
          <Link href="/vaerksted/salg" className={styles.row}>
            Salg
          </Link>
        </li>
        <li>
          <Link href="/vaerksted/butik" className={styles.row}>
            Butiksoplysninger
          </Link>
        </li>
      </ul>
      <SignOut />
    </div>
  );
}
