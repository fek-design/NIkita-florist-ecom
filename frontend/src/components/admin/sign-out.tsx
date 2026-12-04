"use client";

import { useRouter } from "next/navigation";
import { adminFetch } from "@/lib/admin-api";
import styles from "./admin.module.css";

/** "Log ud" (B2): ends this device's session. */
export function SignOut() {
  const router = useRouter();
  return (
    <button
      type="button"
      className={styles.textLink}
      onClick={async () => {
        await adminFetch("/vaerksted/auth/sign-out", { method: "POST" }).catch(
          () => {},
        );
        router.replace("/vaerksted/log-ind");
      }}
    >
      Log ud
    </button>
  );
}
