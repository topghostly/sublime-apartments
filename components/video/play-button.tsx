import { Pause, Play } from "lucide-react";

const looks = {
  /** A white square cut into the corner of the video, like the photo count on photos. */
  corner: "absolute right-0 bottom-0 z-10 bg-paper text-ink hover:bg-surface focus-visible:outline-ink",
  /** Only a small faint icon, for a video behind other things. Clear once pointed at. */
  bare: "text-paper opacity-60 hover:opacity-100 focus-visible:opacity-100 focus-visible:outline-paper [&>svg]:size-4",
};

/** Starts or stops a silent video. Always big enough for a thumb. */
export function PlayButton({
  playing,
  onClick,
  what,
  look = "corner",
  className = "",
}: {
  playing: boolean;
  onClick: () => void;
  /** Names the video for screen readers, as in "Stop the video of the gate". */
  what: string;
  look?: keyof typeof looks;
  className?: string;
}) {
  const Icon = playing ? Pause : Play;
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={`${playing ? "Stop" : "Play"} the video: ${what}`}
      className={`grid size-11 place-items-center transition-[background-color,opacity] duration-300 focus-visible:outline-2 focus-visible:-outline-offset-4 ${looks[look]} ${className}`}
    >
      <Icon aria-hidden="true" strokeWidth={0} fill="currentColor" className="size-[1.125rem]" />
    </button>
  );
}
