import { Suspense } from "react";
import { AdminNav } from "@/components/admin/admin-nav";
import { PanelSkeleton } from "@/components/admin/skeletons";
import { navCounts } from "@/lib/data/admin";
import { requireUser } from "@/lib/auth/session";
import { can } from "@/lib/auth/permissions";

/** Signed-in admin screens: sidebar and page. Without a valid session, back to sign-in. */
export default function PanelLayout({ children }: LayoutProps<"/admin">) {
  return (
    <Suspense fallback={<PanelSkeleton />}>
      <Panel>{children}</Panel>
    </Suspense>
  );
}

async function Panel({ children }: { children: React.ReactNode }) {
  const user = await requireUser();
  const counts = await navCounts();

  return (
    <div className="lg:pl-64">
      <AdminNav
        counts={{
          enquiries: can(user, "enquiries") ? counts.enquiries : 0,
          awaiting: can(user, "bookings") ? counts.awaiting : 0,
        }}
        user={{
          name: user.name,
          isOwner: user.isOwner,
          permissions: user.permissions,
          viaMasterKey: user.viaMasterKey,
        }}
      />
      {user.viaMasterKey && (
        <p className="border-b border-line bg-surface-2 px-5 py-2.5 text-[0.8125rem] text-ink/80 md:px-8">
          Signed in with the developer master key. This session ends in two hours.
        </p>
      )}
      <main id="main" className="mx-auto w-full max-w-[1200px] px-5 py-8 md:px-8 md:py-10">
        {children}
      </main>
    </div>
  );
}
