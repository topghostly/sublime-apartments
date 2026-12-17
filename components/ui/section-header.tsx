import type { ReactNode } from "react";

type SectionHeaderProps = {
  eyebrow?: string;
  title: ReactNode;
  description?: ReactNode;
  /** Extra content under the description, such as a link or button. */
  action?: ReactNode;
  as?: "h1" | "h2";
  className?: string;
};

/**
 * Heading on the left, short muted paragraph on the right.
 * Stacks on small screens.
 */
export function SectionHeader({
  eyebrow,
  title,
  description,
  action,
  as: Heading = "h2",
  className = "",
}: SectionHeaderProps) {
  return (
    <div className={`grid gap-6 lg:grid-cols-12 lg:gap-8 ${className}`}>
      <div className="lg:col-span-7">
        {eyebrow && <p className="mb-5 text-[0.9375rem] text-muted">{eyebrow}</p>}
        <Heading className={`${Heading === "h1" ? "text-h1" : "text-h2"} max-w-[16ch] text-balance`}>
          {title}
        </Heading>
      </div>
      {(description || action) && (
        <div className="flex flex-col items-start gap-6 lg:col-span-4 lg:col-start-9 lg:pt-3">
          {description && (
            <p className="max-w-[42ch] text-[0.9375rem] leading-[1.6] text-muted">{description}</p>
          )}
          {action}
        </div>
      )}
    </div>
  );
}
