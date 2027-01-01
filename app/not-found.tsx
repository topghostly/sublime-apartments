import { LogoMark } from "@/components/logo";
import { Container } from "@/components/ui/container";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <Container className="flex min-h-[80svh] flex-col justify-center pt-36 pb-24">
      <div>
        <LogoMark className="h-12 w-auto" />
      </div>
      <h1 className="mt-10 max-w-[14ch] text-h1">We could not find that page</h1>
      <p className="mt-6 max-w-[44ch] text-[0.9375rem] leading-[1.6] text-muted">
        The link may be old, or the page may have moved. Please use one of the buttons below.
      </p>
      <div className="mt-10 flex flex-wrap gap-3">
        <Button href="/">Go to the home page</Button>
        <Button href="/apartments" variant="outline">
          See apartments
        </Button>
      </div>
    </Container>
  );
}
