import type { Metadata } from "next";
import { PageHead } from "@/components/admin/ui";
import { ApartmentForm } from "@/components/admin/apartment-form";
import { requestTime } from "@/lib/admin/now";

export const metadata: Metadata = { title: "Add apartment" };

export default async function NewApartment() {
  await requestTime();
  return (
    <>
      <PageHead
        back={{ href: "/admin/apartments", label: "Apartments" }}
        title="Add an apartment"
        description="Fill in what you can now. It stays hidden from the website until you switch it on at the end."
      />
      <ApartmentForm />
    </>
  );
}
