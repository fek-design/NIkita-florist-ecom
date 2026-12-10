import { Suspense } from "react";
import { SiteFooter } from "@/components/site-footer";
import { RouteFocus } from "@/components/route-focus";
import { SiteHeader } from "@/components/site-header";

/** The shop's frame: skip link, navbar (sticky, DD-27), content, footer C. */
export default function ShopLayout({ children }: LayoutProps<"/">) {
  return (
    <>
      <a href="#indhold" className="skip-link">
        Gå til indhold
      </a>
      <SiteHeader />
      <main id="indhold" tabIndex={-1}>
        {children}
      </main>
      {/* usePathname suspends on pages whose slug is only known at request
          time (cacheComponents); it renders nothing, so no fallback. */}
      <Suspense>
        <RouteFocus />
      </Suspense>
      <SiteFooter />
    </>
  );
}
