import Link from "next/link";
import { searchJobs } from "../lib/adzuna";
import { getSavedJobUrls } from "../lib/data";
import { getUserId } from "../lib/session";
import SaveJobButton from "../ui/components/save-job-button";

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

function formatSalary(min: number | null, max: number | null) {
  if (!min && !max) return null;
  const fmt = (n: number) => `$${Math.round(n).toLocaleString("en-US")}`;
  if (min && max) return `${fmt(min)} \u2013 ${fmt(max)}`;
  return fmt((min ?? max) as number);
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

  const { jobs, total, totalPages, page, error } = await searchJobs({
    what,
    where,
    page: requestedPage,
  });

  // Links this user already saved, so the button shows "Saved".
  const savedUrls = new Set(await getSavedJobUrls());

  // Build a link that keeps the current search.
  function pageHref(target: number) {
    const query = new URLSearchParams();
    if (what) query.set("what", what);
    if (where) query.set("where", where);
    query.set("page", String(target));
    return `/jobs?${query.toString()}`;
  }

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

      <form
        action="/jobs"
        method="get"
        className="flex flex-wrap items-center gap-3"
      >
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

      {error ? (
        <p
          role="alert"
          className="rounded-lg border border-red-300 p-6 text-red-700 dark:border-red-800 dark:text-red-300"
        >
          {error}
        </p>
      ) : (
        <>
          <p
            aria-live="polite"
            className="text-sm text-zinc-600 dark:text-zinc-400"
          >
            {total.toLocaleString("en-US")} jobs found
          </p>

          {jobs.length === 0 ? (
            <p className="rounded-lg border border-zinc-300 p-6 dark:border-zinc-700">
              No jobs match your search.
            </p>
          ) : (
            <ul className="space-y-4">
              {jobs.map((job) => {
                const salary = formatSalary(job.salaryMin, job.salaryMax);
                return (
                  <li
                    key={job.id}
                    className="space-y-2 rounded-lg border border-zinc-300 p-6 shadow-md dark:border-zinc-700"
                  >
                    <h2 className="text-xl font-semibold">
                      <a
                        href={job.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="hover:underline"
                      >
                        {job.title}
                      </a>
                    </h2>
                    <p>
                      {job.company}
                      {job.location ? ` \u00b7 ${job.location}` : ""}
                    </p>
                    {salary && <p className="text-sm">{salary}</p>}
                    <p className="line-clamp-3 text-sm text-zinc-600 dark:text-zinc-400">
                      {job.description}
                    </p>
                    {job.url && (
                      <SaveJobButton
                        company={job.company}
                        position={job.title}
                        jobUrl={job.url}
                        alreadySaved={savedUrls.has(job.url)}
                      />
                    )}
                  </li>
                );
              })}
            </ul>
          )}

          {totalPages > 1 && (
            <nav
              aria-label="Pagination"
              className="flex items-center justify-between"
            >
              {page > 1 ? (
                <Link href={pageHref(page - 1)} className={linkButton}>
                  Previous
                </Link>
              ) : (
                <span />
              )}
              <span className="text-sm">
                Page {page} of {totalPages}
              </span>
              {page < totalPages ? (
                <Link href={pageHref(page + 1)} className={linkButton}>
                  Next
                </Link>
              ) : (
                <span />
              )}
            </nav>
          )}
        </>
      )}

      <p className="text-xs text-zinc-500">Jobs by Adzuna</p>
    </main>
  );
}