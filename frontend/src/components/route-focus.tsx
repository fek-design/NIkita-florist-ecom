"use client";
// After a link inside the shop opens another page, keyboard focus starts at
// the top of the new page's content, not wherever the old page left it
// (agent walkthroughs 10 Dec, keyboard persona: the next Tab jumped to the
// footer). The first page load is left alone, so the skip link stays first.
import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";

export function RouteFocus() {
  const pathname = usePathname();
  const first = useRef(true);
  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    document.getElementById("indhold")?.focus({ preventScroll: true });
  }, [pathname]);
  return null;
}
