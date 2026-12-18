import { Container } from "@/components/ui/container";

// Loading placeholders for the public apartment pages, laid out like the real ones.

function Bone({ className = "" }: { className?: string }) {
  return <span aria-hidden="true" className={`skeleton block ${className}`} />;
}

export function ApartmentListSkeleton() {
  return (
    <div role="status" aria-busy="true">
      <span className="sr-only">Loading apartments…</span>
      <Container className="pt-36 pb-12 md:pt-44 md:pb-16">
        <div className="grid gap-6 lg:grid-cols-12 lg:items-end lg:gap-8">
          <div className="lg:col-span-7">
            <Bone className="h-4 w-24" />
            <Bone className="mt-6 h-14 w-4/5 md:h-20" />
          </div>
          <div className="space-y-2.5 lg:col-span-4 lg:col-start-9">
            <Bone className="h-4 w-full" />
            <Bone className="h-4 w-4/5" />
          </div>
        </div>
      </Container>
      <Container className="pb-28 md:pb-40">
        <Bone className="h-20 w-full md:h-[4.5rem]" />
        <div className="mt-16 grid gap-7 md:mt-24 md:gap-9 lg:grid-cols-12 lg:items-center lg:gap-12">
          <div className="hidden aspect-[16/10] grid-cols-3 grid-rows-2 gap-2 md:grid lg:col-span-7">
            <Bone className="col-span-2 row-span-2 h-full" />
            <Bone className="h-full" />
            <Bone className="h-full" />
          </div>
          <Bone className="aspect-[4/5] w-[84%] md:hidden" />
          <div className="lg:col-span-5">
            <Bone className="h-4 w-32" />
            <Bone className="mt-4 h-12 w-3/4" />
            <Bone className="mt-5 h-4 w-full" />
            <Bone className="mt-2 h-4 w-2/3" />
            <Bone className="mt-8 h-5 w-4/5" />
            <div className="mt-8 flex items-center justify-between gap-6">
              <Bone className="h-7 w-36" />
              <Bone className="h-12 w-52" />
            </div>
          </div>
        </div>
      </Container>
    </div>
  );
}

export function ApartmentDetailSkeleton() {
  return (
    <div role="status" aria-busy="true" className="pt-28 md:pt-32">
      <span className="sr-only">Loading the apartment…</span>
      <Container>
        <Bone className="h-4 w-40" />
        <div className="mt-6 grid gap-6 lg:grid-cols-12 lg:items-end lg:gap-8">
          <div className="lg:col-span-7">
            <Bone className="h-14 w-3/4 md:h-20" />
            <Bone className="mt-5 h-4 w-44" />
          </div>
          <div className="flex flex-wrap gap-x-6 gap-y-2 lg:col-span-5 lg:justify-end">
            {["w-24", "w-24", "w-32", "w-16"].map((w, i) => (
              <Bone key={i} className={`h-5 ${w}`} />
            ))}
          </div>
        </div>
        <div className="mt-10 grid grid-cols-2 gap-2 md:mt-12 md:grid-cols-12 md:grid-rows-[repeat(2,clamp(220px,21vw,380px))] md:gap-3">
          <Bone className="col-span-2 aspect-[4/3] md:col-span-6 md:row-span-2 md:aspect-auto" />
          {Array.from({ length: 4 }, (_, i) => (
            <Bone key={i} className="aspect-square md:col-span-3 md:aspect-auto" />
          ))}
        </div>
        <div className="mt-16 grid gap-16 md:mt-20 lg:grid-cols-12 lg:gap-8">
          <div className="space-y-4 lg:col-span-7">
            <Bone className="h-7 w-2/3" />
            <div className="space-y-3 pt-4">
              {["w-full", "w-11/12", "w-full", "w-4/5", "w-full", "w-3/5"].map((w, i) => (
                <Bone key={i} className={`h-4 ${w}`} />
              ))}
            </div>
          </div>
          <div className="order-first lg:order-none lg:col-span-5 lg:col-start-8 xl:col-span-4 xl:col-start-9">
            <div className="space-y-5 bg-paper p-6 shadow-[inset_0_0_0_1px_var(--color-line)]">
              <Bone className="h-7 w-40" />
              <Bone className="h-14 w-full" />
              <Bone className="h-14 w-full" />
              <Bone className="h-12 w-full" />
            </div>
          </div>
        </div>
      </Container>
    </div>
  );
}
