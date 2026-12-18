import type { Metadata } from "next";
import { Lock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Panel } from "@/components/admin/ui";
import { requireUser } from "@/lib/auth/session";
import { isPermission, PERMISSIONS } from "@/lib/auth/permissions";

export const metadata: Metadata = { title: "No access" };

export default async function NoAccess({ searchParams }: PageProps<"/admin/no-access">) {
  await requireUser();
  const area = (await searchParams).area;
  const name = typeof area === "string" && isPermission(area) ? PERMISSIONS[area].label : "that page";

  return (
    <Panel className="mx-auto max-w-xl">
      <div className="py-6 text-center">
        <Lock aria-hidden="true" strokeWidth={1.25} className="mx-auto size-8 text-muted" />
        <h1 className="mt-5 text-[1.5rem] tracking-[-0.02em]">You don&apos;t have access to {name}</h1>
        <p className="mx-auto mt-3 max-w-[40ch] text-[0.9375rem] leading-[1.6] text-muted">
          The owner chooses what each person can open. Ask them to tick it for you on the Team page.
        </p>
        <div className="mt-8">
          <Button href="/admin" variant="outline">
            Back to the overview
          </Button>
        </div>
      </div>
    </Panel>
  );
}
