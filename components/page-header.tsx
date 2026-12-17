import type { ReactNode } from "react";
import { Container } from "@/components/ui/container";
import { SectionHeader } from "@/components/ui/section-header";

/** Top of every inner page: clears the fixed header, then heading left, note right. */
export function PageHeader({
  eyebrow,
  title,
  description,
  action,
}: {
  eyebrow?: string;
  title: ReactNode;
  description?: ReactNode;
  action?: ReactNode;
}) {
  return (
    <Container className="pb-12 pt-36 md:pb-16 md:pt-44">
      <SectionHeader as="h1" eyebrow={eyebrow} title={title} description={description} action={action} />
    </Container>
  );
}
