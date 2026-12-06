"use client";

// Shown when the dashboard fails to load. reset() retries the page.
export default function DashboardError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <main className="mx-auto w-full max-w-2xl space-y-4 px-4 py-10">
      <h1 className="text-2xl font-bold">Could not load the dashboard</h1>
      <p>Something went wrong. Please try again.</p>
      <button
        type="button"
        onClick={reset}
        className="rounded-md bg-blue-700 px-4 py-2 font-medium text-white hover:bg-blue-800"
      >
        Try again
      </button>
    </main>
  );
}