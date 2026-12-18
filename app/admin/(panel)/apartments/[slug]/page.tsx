import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ArrowUpRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PageHead } from "@/components/admin/ui";
import { ApartmentForm } from "@/components/admin/apartment-form";
import { getApartment } from "@/content/apartments";
import { requestTime } from "@/lib/admin/now";

export async function generateMetadata({ params }: PageProps<"/admin/apartments/[slug]">): Promise<Metadata> {
  return { title: `Edit ${getApartment((await params).slug)?.name ?? "apartment"}` };
}

export default async function EditApartment({ params }: PageProps<"/admin/apartments/[slug]">) {
  const a = getApartment((await params).slug);
  if (!a) notFound();
  await requestTime();
  return (
    <>
      <PageHead
        back={{ href: "/admin/apartments", label: "Apartments" }}
        title={a.name}
        description="Changes show on the website as soon as you save."
        actions={
          <Button href={`/apartments/${a.slug}`} variant="outline" size="sm" icon={ArrowUpRight}>
            View on site
          </Button>
        }
      />
      <ApartmentForm apartment={a} />
    </>
  );
}
