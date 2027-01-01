import { Bone } from "@/components/ui/bone";
import { Container } from "@/components/ui/container";

/** Shown while a blog post or a guide opens, laid out like the real page. */
export function ArticleSkeleton({ label }: { label: string }) {
  return (
    <div role="status" aria-busy="true" className="pt-28 pb-28 md:pt-32 md:pb-40">
      <span className="sr-only">{label}</span>
      <Container>
        <Bone className="h-4 w-48" />
        <div className="mt-8 grid gap-6 lg:grid-cols-12 lg:gap-8">
          <div className="lg:col-span-8">
            <Bone className="h-4 w-32" />
            <Bone className="mt-5 h-11 w-full md:h-16 md:w-3/4" />
            <Bone className="mt-3 h-11 w-2/3 md:h-16 md:w-1/2" />
          </div>
          <div className="space-y-2.5 lg:col-span-4 lg:self-end">
            <Bone className="h-4 w-full" />
            <Bone className="h-4 w-3/5" />
          </div>
        </div>
        <Bone className="mt-12 aspect-[4/3] md:mt-16 md:aspect-[16/9]" />
        <div className="mx-auto mt-14 max-w-[68ch] space-y-3 md:mt-20">
          {["w-full", "w-11/12", "w-full", "w-4/5", "w-full", "w-3/5"].map((w, i) => (
            <Bone key={i} className={`h-4 ${w}`} />
          ))}
        </div>
      </Container>
    </div>
  );
}
