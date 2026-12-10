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
      <RouteFocus />
      <SiteFooter />
    </>
  );
}
