// Server side: who is signed in, from the session cookie the browser sent.
import { cookies } from "next/headers";
import { backendFetch } from "@/lib/backend";

export type Owner = { email: string; passkeys: number };

export async function currentOwner(): Promise<Owner | null> {
  const cookie = (await cookies()).toString();
  if (!cookie.includes("nn_admin=")) return null;
  try {
    const res = await backendFetch("/vaerksted/auth/me", {
      headers: { cookie },
    });
    return res.ok ? ((await res.json()) as Owner) : null;
  } catch {
    return null;
  }
}

/** A back-office GET from a server page, with the owner's cookie; null when it fails. */
export async function ownerGet<T>(path: string): Promise<T | null> {
  const cookie = (await cookies()).toString();
  try {
    const res = await backendFetch(path, { headers: { cookie } });
    return res.ok ? ((await res.json()) as T) : null;
  } catch {
    return null;
  }
}
