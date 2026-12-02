import { Suspense } from "react";
import Link from "next/link";
import { getUserId } from "../lib/session";
import JobResults from "../ui/components/job-results";

type JobsPageProps = {
  searchParams: Promise<{
    what?: string | string[];
    where?: string | string[];
    page?: string | string[];
  }>;
};

// Take the first value if a query parameter is repeated.
function first(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value;
}

// Grey placeholder cards shown while Adzuna results load
function ResultsSkeleton() {
  return (
    <ul className="space-y-4" aria-hidden="true">
      {Array.from({ length: 6 }).map((_, i) => (
        <li key={i} className="space-y-3 rounded-lg border border-zinc-300 p-6 dark:border-zinc-700">
          <div className="h-5 w-2/3 animate-pulse rounded bg-zinc-200 dark:bg-zinc-800" />
          <div className="h-4 w-1/3 animate-pulse rounded bg-zinc-200 dark:bg-zinc-800" />
          <div className="h-4 w-full animate-pulse rounded bg-zinc-200 dark:bg-zinc-800" />
        </li>
      ))}
    </ul>
  );
}

// Sets the browser tab title
export const metadata = { title: "Jobs" };

export default async function JobsPage({ searchParams }: JobsPageProps) {
  const userId = await getUserId();
  if (!userId) {
    return (
      <main className="mx-auto w-full max-w-4xl px-4 py-10">
        <p>Please sign in to search jobs.</p>
      </main>
    );
  }

  const params = await searchParams;
  const what = first(params.what) ?? "";
  const where = first(params.where) ?? "";
  const requestedPage = Number(first(params.page)) || 1;

  const inputClass =
    "rounded-md border border-zinc-300 bg-white px-3 py-2 text-zinc-900 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100";
  const linkButton =
    "rounded-md border border-zinc-300 px-4 py-2 font-medium hover:bg-zinc-100 dark:border-zinc-700 dark:hover:bg-zinc-800";

  return (
    <main className="mx-auto w-full max-w-4xl space-y-6 px-4 py-10">
      <header className="space-y-2">
        <h1 className="text-3xl font-bold">Find Jobs</h1>
        <p className="text-zinc-600 dark:text-zinc-400">
          Search current openings, then save the ones you want to track.
        </p>
      </header>

      <form action="/jobs" method="get" className="flex flex-wrap items-center gap-3">
        <label htmlFor="what" className="sr-only">
          Job title or keywords
        </label>
        <input
          id="what"
          name="what"
          type="search"
          defaultValue={what}
          placeholder="Job title or keywords"
          className={`${inputClass} min-w-56 flex-1`}
        />

        <label htmlFor="where" className="sr-only">
          Location
        </label>
        <input
          id="where"
          name="where"
          type="search"
          defaultValue={where}
          placeholder="City or state"
          className={`${inputClass} min-w-40`}
        />

        <button
          type="submit"
          className="rounded-md bg-blue-700 px-4 py-2 font-medium text-white hover:bg-blue-800"
        >
          Search
        </button>
        {(what || where) && (
          <Link href="/jobs" className={linkButton}>
            Clear
          </Link>
        )}
      </form>

      {/* The key makes the skeleton show again on every new search or page */}
      <Suspense
        key={`${what}|${where}|${requestedPage}`}
        fallback={<ResultsSkeleton />}
      >
        <JobResults what={what} where={where} requestedPage={requestedPage} />
      </Suspense>

      <p className="text-xs text-zinc-500">Jobs by Adzuna</p>
    </main>
  );
}