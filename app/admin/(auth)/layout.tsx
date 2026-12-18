import { Suspense } from "react";
import { AuthCardSkeleton } from "@/components/admin/auth-card";

/** Sign-in screens: no sidebar, one card in the middle. */
export default function AuthLayout({ children }: LayoutProps<"/admin">) {
  return (
    <main id="main" className="grid min-h-dvh flex-1 place-items-center px-5 py-16">
      <Suspense fallback={<AuthCardSkeleton />}>{children}</Suspense>
    </main>
  );
}
