import { redirect } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";
import { AdminTabs } from "@/components/admin/admin-tabs";
import { currentOwner } from "@/lib/admin-session";
import styles from "@/components/admin/admin.module.css";

/** Every back-office screen except sign-in: a session, or off to sign in. */
export default function SignedInLayout({
  children,
}: LayoutProps<"/vaerksted">) {
  return (
    <Suspense fallback={null}>
      <Guard>{children}</Guard>
    </Suspense>
  );
}

async function Guard({ children }: { children: React.ReactNode }) {
  // Always at request time: the back office is never prerendered (Next
  // stopped on an unstable value under the guard while prerendering).
  await connection();
  const owner = await currentOwner();
  if (!owner) redirect("/vaerksted/log-ind");
  return (
    <>
      <main className={styles.main}>{children}</main>
      <AdminTabs />
    </>
  );
}
