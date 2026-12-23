import { Suspense } from "react";
import { AdminNav } from "@/components/admin/admin-nav";
import { PanelSkeleton } from "@/components/admin/skeletons";
import { navCounts } from "@/lib/data/admin";
import { requireUser } from "@/lib/auth/session";
import { can } from "@/lib/auth/permissions";

/**
 * Full-screen admin tools: the blog editor. Same sidebar and sign-in check as the panel,
 * but the page fills the space beside it instead of sitting in a centred column.
 */
export default function EditorLayout({ children }: LayoutProps<"/admin">) {
  return (
    <Suspense fallback={<PanelSkeleton />}>
      <Editor>{children}</Editor>
    </Suspense>
  );
}

async function Editor({ children }: { children: React.ReactNode }) {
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
      {/* Below the 4rem phone top bar; full height beside the sidebar on desktop. */}
      <main id="main" className="h-[calc(100dvh-4rem)] overflow-hidden bg-paper lg:h-dvh">
        {children}
      </main>
    </div>
  );
}
