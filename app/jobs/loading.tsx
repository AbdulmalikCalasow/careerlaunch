// Shown automatically while /jobs is loading (Next.js uses this file by name)
export default function Loading() {
  return (
    <main className="mx-auto w-full max-w-4xl space-y-6 px-4 py-10">
      {/* Fake search bar */}
      <div className="h-10 w-full animate-pulse rounded bg-zinc-200 dark:bg-zinc-800" />

      {/* Six fake job cards */}
      <ul className="space-y-4">
        {Array.from({ length: 6 }).map((_, i) => (
          <li key={i} className="space-y-3 rounded border p-4">
            <div className="h-5 w-2/3 animate-pulse rounded bg-zinc-200 dark:bg-zinc-800" />
            <div className="h-4 w-1/3 animate-pulse rounded bg-zinc-200 dark:bg-zinc-800" />
            <div className="h-4 w-full animate-pulse rounded bg-zinc-200 dark:bg-zinc-800" />
          </li>
        ))}
      </ul>
    </main>
  );
}