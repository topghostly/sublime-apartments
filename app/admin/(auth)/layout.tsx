import { Suspense } from "react";

/** Sign-in screens: no sidebar, one card in the middle. */
export default function AuthLayout({ children }: LayoutProps<"/admin">) {
  return (
    <main id="main" className="grid min-h-dvh flex-1 place-items-center px-5 py-16">
      <Suspense fallback={null}>{children}</Suspense>
    </main>
  );
}
