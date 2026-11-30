import { Suspense } from "react";
import { AddPasskey } from "@/components/admin/add-passkey";
import { currentOwner } from "@/lib/admin-session";
import styles from "@/components/admin/admin.module.css";

/** "I dag" (B2). The order list comes in task 4; for now the signed-in start. */
export default function Today() {
  return (
    <div className={styles.page}>
      <h1>I dag</h1>
      <Suspense fallback={null}>
        <PasskeyOffer />
      </Suspense>
    </div>
  );
}

async function PasskeyOffer() {
  const owner = await currentOwner();
  return owner && owner.passkeys === 0 ? <AddPasskey /> : null;
}
