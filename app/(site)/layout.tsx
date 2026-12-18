import { Suspense } from "react";
import { Intro, introScript } from "@/components/intro";
import { SiteHeader, SiteHeaderWithPath } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";

/** Public site: intro, header, page, footer. The admin has its own layout. */
export default function SiteLayout({ children }: LayoutProps<"/">) {
  return (
    <>
      <script dangerouslySetInnerHTML={{ __html: introScript }} />
      <Intro />
      <Suspense fallback={<SiteHeader />}>
        <SiteHeaderWithPath />
      </Suspense>
      <main id="main" className="flex-1">
        {children}
      </main>
      <SiteFooter />
    </>
  );
}
