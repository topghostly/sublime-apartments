import { Suspense } from "react";
import { connection } from "next/server";
import { Eye } from "lucide-react";
import { AdminNav } from "@/components/admin/admin-nav";
import { demoBookings, demoEnquiries, demoUser } from "@/lib/admin/demo";

/** Signed-in admin screens: sidebar, preview banner, page. */
export default function PanelLayout({ children }: LayoutProps<"/admin">) {
  return (
    <Suspense fallback={<div className="min-h-dvh bg-surface" aria-label="Loading" />}>
      <Panel>{children}</Panel>
    </Suspense>
  );
}

async function Panel({ children }: { children: React.ReactNode }) {
  // Per request, as it will be once sign-in is on. Connected: `const user = await requireAdmin()`
  // here, which redirects to /admin/login without a valid session.
  await connection();
  const user = demoUser;
  const counts = {
    enquiries: demoEnquiries.filter((e) => e.status === "new").length,
    awaiting: demoBookings.filter((b) => b.status === "awaiting-payment").length,
  };

  return (
    <div className="lg:pl-64">
      <AdminNav counts={counts} user={user} />
      <p className="flex items-center gap-2.5 border-b border-line bg-surface-2 px-5 py-2.5 text-[0.8125rem] text-ink/80 md:px-8">
        <Eye aria-hidden="true" strokeWidth={1.5} className="size-4 shrink-0" />
        Preview with sample data. Nothing you change here is saved yet.
      </p>
      <main id="main" className="mx-auto w-full max-w-[1200px] px-5 py-8 md:px-8 md:py-10">
        {children}
      </main>
    </div>
  );
}
