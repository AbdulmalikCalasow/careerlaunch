import Link from "next/link";
import { searchJobs } from "../../lib/adzuna";
import { getSavedJobUrls } from "../../lib/data";
import SaveJobButton from "./save-job-button";

type JobResultsProps = {
  what: string;
  where: string;
  requestedPage: number;
};

// Formats the salary range, or returns null if there is no salary
function formatSalary(min: number | null, max: number | null) {
  if (!min && !max) return null;
  const fmt = (n: number) => `$${Math.round(n).toLocaleString("en-US")}`;
  if (min && max) return `${fmt(min)} \u2013 ${fmt(max)}`;
  return fmt((min ?? max) as number);
}

// Async server component: this is the slow part that streams in
export default async function JobResults({
  what,
  where,
  requestedPage,
}: JobResultsProps) {
  // Slow Adzuna call
  const { jobs, total, totalPages, page, error } = await searchJobs({
    what,
    where,
    page: requestedPage,
  });

  // Links this user already saved, so the button shows "Saved"
  const savedUrls = new Set(await getSavedJobUrls());

  // Build a link that keeps the current search
  function pageHref(target: number) {
    const query = new URLSearchParams();
    if (what) query.set("what", what);
    if (where) query.set("where", where);
    query.set("page", String(target));
    return `/jobs?${query.toString()}`;
  }

  const linkButton =
    "rounded-md border border-zinc-300 px-4 py-2 font-medium hover:bg-zinc-100 dark:border-zinc-700 dark:hover:bg-zinc-800";

  if (error) {
    return (
      <p
        role="alert"
        className="rounded-lg border border-red-300 p-6 text-red-700 dark:border-red-800 dark:text-red-300"
      >
        {error}
      </p>
    );
  }

  return (
    <>
      <p aria-live="polite" className="text-sm text-zinc-600 dark:text-zinc-400">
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
        <nav aria-label="Pagination" className="flex items-center justify-between">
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
  );
}