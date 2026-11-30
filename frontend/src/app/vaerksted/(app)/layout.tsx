import { redirect } from "next/navigation";
import { Suspense } from "react";
import { currentOwner } from "@/lib/admin-session";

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
  const owner = await currentOwner();
  if (!owner) redirect("/vaerksted/log-ind");
  return <>{children}</>;
}
