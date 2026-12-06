// Gray placeholder shown while the status counts load.
export function CountsSkeleton() {
  return (
    <div
      aria-label="Loading status counts"
      className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5"
    >
      {Array.from({ length: 5 }).map((_, index) => (
        <div
          key={index}
          className="h-24 animate-pulse rounded-lg bg-zinc-200 dark:bg-zinc-800"
        />
      ))}
    </div>
  );
}

// Gray placeholder shown while the follow-up list loads.
export function FollowUpsSkeleton() {
  return (
    <div aria-label="Loading follow-ups" className="space-y-3">
      {Array.from({ length: 3 }).map((_, index) => (
        <div
          key={index}
          className="h-16 animate-pulse rounded-lg bg-zinc-200 dark:bg-zinc-800"
        />
      ))}
    </div>
  );
}