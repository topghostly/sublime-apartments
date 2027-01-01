import { FadeImage as Image } from "@/components/ui/fade-image";
import { ClipVideo } from "@/components/video/clip-video";
import { building } from "@/content/photos";
import { clips } from "@/content/videos";

const steps = [
  {
    photo: building.street,
    title: "On the road",
    text: "Look for a brown and grey building. The fence is the same colour, and there are small palm trees in front.",
    span: "md:col-span-5",
  },
  {
    clip: clips.gate,
    title: "At the gate",
    text: "The gate is black. You will see the number 2 on the wall beside it.",
    span: "md:col-span-4",
  },
  {
    photo: building.courtyard,
    title: "At the door",
    text: "The front doors face the compound. If your flat is upstairs, the door is on the balcony.",
    span: "md:col-span-3",
  },
];

/** What a first-time guest sees on the way in, in order: a row on wide screens, a strip to swipe on phones. */
export function FindUs({ className = "" }: { className?: string }) {
  return (
    <ol
      aria-label="How to find us"
      className={`-mx-5 flex snap-x snap-mandatory [scrollbar-width:none] gap-3 overflow-x-auto px-5 md:mx-0 md:grid md:grid-cols-12 md:overflow-visible md:px-0 ${className}`}
    >
      {steps.map((s, i) => (
        <li key={s.title} className={`w-[84%] shrink-0 snap-center md:w-auto ${s.span}`}>
          <div className="relative aspect-[4/3] overflow-hidden bg-surface md:aspect-auto md:h-[clamp(16rem,27vw,27rem)]">
            {s.clip ? (
              <ClipVideo clip={s.clip} sizes="(min-width: 768px) 34vw, 84vw" />
            ) : (
              <Image
                src={s.photo.src}
                alt={s.photo.alt}
                fill
                sizes="(min-width: 768px) 42vw, 84vw"
                className="object-cover"
              />
            )}
          </div>
          <div className="mt-4 flex gap-4">
            <span className="text-h3 text-muted tabular-nums">{i + 1}</span>
            <div>
              <h3 className="text-h3">{s.title}</h3>
              <p className="mt-1.5 max-w-[42ch] text-[0.9375rem] leading-[1.6] text-muted">{s.text}</p>
            </div>
          </div>
        </li>
      ))}
    </ol>
  );
}
