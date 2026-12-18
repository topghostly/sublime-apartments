import { PageHeader } from "@/components/page-header";
import { Container } from "@/components/ui/container";

type Section = { heading: string; text: string };

/** Draft legal text: replaced by the client-approved version before launch. */
export function LegalPage({
  title,
  updated,
  sections,
}: {
  title: string;
  updated: string;
  sections: Section[];
}) {
  return (
    <>
      <PageHeader
        eyebrow={`Last updated ${updated}`}
        title={title}
        description="This is a working draft. The final version will be approved before the site takes real bookings."
      />
      <Container className="pb-28 md:pb-40">
        <div className="max-w-[68ch] border-t border-line">
          {sections.map((s) => (
            <section key={s.heading} className="border-b border-line py-8">
              <h2 className="text-h3">{s.heading}</h2>
              <p className="mt-3 text-[1rem] leading-[1.7] text-ink/80">{s.text}</p>
            </section>
          ))}
        </div>
      </Container>
    </>
  );
}
