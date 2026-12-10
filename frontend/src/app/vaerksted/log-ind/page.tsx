import { SignIn } from "@/components/admin/sign-in";

/** B1 and B1b: Face ID, or password and a code by email (DD-20, DD-41).
 *  In a <main> like every other page, so screen readers can jump to it
 *  (axe landmark-one-main, hardening 10 Dec). */
export default function SignInPage() {
  return (
    <main>
      <SignIn />
    </main>
  );
}
