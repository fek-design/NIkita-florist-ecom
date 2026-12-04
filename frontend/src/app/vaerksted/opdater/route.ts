import { revalidatePath, revalidateTag } from "next/cache";
import { currentOwner } from "@/lib/admin-session";

// After she saves in the back office, the shop must show it at once (spec
// back-office: "the storefront shows it ... without her opening it";
// shop-details). Clears the named cached data; only for a signed-in owner,
// only for known tags, and only with the shop's own header.
const TAGS = new Set(["shop", "catalogue"]);

export async function POST(request: Request) {
  if (request.headers.get("x-nn-admin") !== "1") {
    return Response.json({ error: "missing header" }, { status: 403 });
  }
  if (!(await currentOwner())) {
    return Response.json({ error: "not signed in" }, { status: 401 });
  }
  const body = (await request.json().catch(() => ({}))) as { tags?: unknown };
  const tags = Array.isArray(body.tags)
    ? body.tags.filter((t): t is string => typeof t === "string" && TAGS.has(t))
    : [];
  // { expire: 0 }: the next visitor gets fresh data, never the old version.
  for (const tag of tags) revalidateTag(tag, { expire: 0 });
  // The front page is also kept as a finished page; the tag alone left it
  // one visit behind in the check of 30 Nov, so the shop's pages are marked
  // for a fresh render too.
  if (tags.length > 0) revalidatePath("/", "layout");
  return Response.json({ refreshed: tags });
}
