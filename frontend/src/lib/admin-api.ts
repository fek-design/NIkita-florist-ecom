// Browser calls to the back office's API. Every call carries the shop's own
// header, which the backend requires for changes (protection against
// cross-site requests), and the session cookie set by the backend.
export async function adminFetch(
  path: string,
  init: RequestInit = {},
): Promise<Response> {
  return fetch(`/api${path}`, {
    ...init,
    credentials: "same-origin",
    headers: {
      "x-nn-admin": "1",
      ...(init.body ? { "content-type": "application/json" } : {}),
      ...init.headers,
    },
  });
}

/** "nikita_nielsen@hotmail.com" → "n••••••••••••@hotmail.com" */
export function maskEmail(email: string): string {
  const [name, domain] = email.split("@");
  if (!name || !domain) return email;
  return `${name[0]}${"•".repeat(Math.max(3, name.length - 1))}@${domain}`;
}

/** After a save: the shop shows the change at once (vaerksted/opdater). */
export async function refreshShop(tags: ("shop" | "catalogue")[]) {
  await fetch("/vaerksted/opdater", {
    method: "POST",
    credentials: "same-origin",
    headers: { "x-nn-admin": "1", "content-type": "application/json" },
    body: JSON.stringify({ tags }),
  }).catch(() => {});
}
