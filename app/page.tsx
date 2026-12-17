import { ArrowUpRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import { SectionHeader } from "@/components/ui/section-header";

// Temporary: replaced by the real home page in Task 4.
export default function Home() {
  return (
    <Container className="space-y-12 pb-24 pt-40">
      <SectionHeader as="h1" title="A calm place to land in Lekki" description="Foundation check." />
      <div className="flex flex-wrap gap-3">
        <Button href="/apartments" icon={ArrowUpRight}>View the apartment</Button>
        <Button href="/apartments" variant="outline">Check availability</Button>
        <Button size="sm">Book a stay</Button>
      </div>
    </Container>
  );
}
