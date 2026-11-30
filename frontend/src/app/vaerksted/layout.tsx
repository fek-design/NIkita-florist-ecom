import type { Metadata } from "next";
import styles from "@/components/admin/admin.module.css";

// The back office: never indexed, never linked from the shop (spec
// back-office "Protected sign-in").
export const metadata: Metadata = {
  title: "Butik · Nikita Nielsen",
  robots: { index: false, follow: false },
};

export default function AdminLayout({ children }: LayoutProps<"/vaerksted">) {
  return <div className={styles.shell}>{children}</div>;
}
