import { env } from "@/env";

/**
 * Server-side call to the backend API. Browser code calls `/api/...` on the
 * frontend instead, which next.config.ts rewrites to the backend.
 */
export async function backendFetch(path: string, init?: RequestInit) {
  const base = env("BACKEND_URL").replace(/\/$/, "");
  return fetch(`${base}${path}`, { ...init, cache: "no-store" });
}

/**
 * False only when BACKEND_URL is not set, which happens in one place: CI's
 * production build, where no backend runs (the server itself refuses to start
 * without it). Loaders check this before their cached part, because in
 * Next 16 an error thrown inside "use cache" while pages are prerendered
 * fails the build, even when the caller catches it (found 4 Dec in CI).
 */
export function hasBackend(): boolean {
  return !!process.env.BACKEND_URL?.trim();
}
