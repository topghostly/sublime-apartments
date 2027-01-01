/** One grey block of a loading placeholder. Give it the size of what it stands for. */
export function Bone({ className = "" }: { className?: string }) {
  return <span aria-hidden="true" className={`skeleton block ${className}`} />;
}
