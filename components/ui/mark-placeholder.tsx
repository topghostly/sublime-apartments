import { LogoMark } from "@/components/logo";

/** Soft grey stand-in while a panel loads: the brand mark, faint, breathing slowly. */
export function MarkPlaceholder({ className = "", label }: { className?: string; label: string }) {
  return (
    <div role="status" aria-label={label} className={`grid place-items-center bg-surface ${className}`}>
      <LogoMark className="h-12 w-auto animate-pulse text-ink/10" />
    </div>
  );
}
