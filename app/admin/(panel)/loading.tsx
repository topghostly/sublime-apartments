import { PageSkeleton } from "@/components/admin/skeletons";

// Fallback for any admin page whose own loading screen has not been fetched yet.
export default function Loading() {
  return <PageSkeleton />;
}
