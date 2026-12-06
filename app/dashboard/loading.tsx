import {
  CountsSkeleton,
  FollowUpsSkeleton,
} from "../ui/components/dashboard-skeletons";

// Shown while the dashboard route itself loads.
export default function Loading() {
  return (
    <main className="mx-auto w-full max-w-4xl space-y-8 px-4 py-10">
      <div className="h-9 w-48 animate-pulse rounded bg-zinc-200 dark:bg-zinc-800" />
      <CountsSkeleton />
      <FollowUpsSkeleton />
    </main>
  );
}