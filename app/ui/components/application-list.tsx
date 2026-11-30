import Link from "next/link";
import {
  APPLICATION_STATUSES,
  type Application,
  type ApplicationStatus,
} from "../../lib/definitions";

type ApplicationListProps = {
  applications: Application[];
  initialStatus?: ApplicationStatus | "All";
  q?: string;
  total: number;
  page: number;
  totalPages: number;
};

export default function ApplicationList({
  applications,
  initialStatus = "All",
  q = "",
  total,
  page,
  totalPages,
}: ApplicationListProps) {
  // Build a link that keeps the current search and status.
  function pageHref(target: number) {
    const params = new URLSearchParams();
    if (q) params.set("q", q);
    if (initialStatus !== "All") params.set("status", initialStatus);
    params.set("page", String(target));
    return `/applications?${params.toString()}`;
  }

  const inputClass =
    "rounded-md border border-zinc-300 bg-white px-3 py-2 text-zinc-900 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100";
  const linkButton =
    "rounded-md border border-zinc-300 px-4 py-2 font-medium hover:bg-zinc-100 dark:border-zinc-700 dark:hover:bg-zinc-800";

  return (
    <section className="space-y-4">
      <form
        action="/applications"
        method="get"
        className="flex flex-wrap items-center gap-3"
      >
        <label htmlFor="search" className="sr-only">
          Search applications
        </label>
        <input
          id="search"
          name="q"
          type="search"
          defaultValue={q}
          placeholder="Search company, position, notes"
          className={`${inputClass} min-w-64 flex-1`}
        />

        <label htmlFor="status-filter" className="font-medium">
          Status:
        </label>
        <select
          id="status-filter"
          name="status"
          defaultValue={initialStatus}
          className={inputClass}
        >
          <option value="All">All statuses</option>
          {APPLICATION_STATUSES.map((status) => (
            <option key={status} value={status}>
              {status}
            </option>
          ))}
        </select>

        <button
          type="submit"
          className="rounded-md bg-blue-700 px-4 py-2 font-medium text-white hover:bg-blue-800"
        >
          Apply
        </button>
        {(q || initialStatus !== "All") && (
          <Link href="/applications" className={linkButton}>
            Clear
          </Link>
        )}
      </form>

      <p
        aria-live="polite"
        className="text-sm text-zinc-600 dark:text-zinc-400"
      >
        {total} {total === 1 ? "application" : "applications"} found
      </p>

      {applications.length === 0 ? (
        <p className="rounded-lg border border-zinc-300 p-6 dark:border-zinc-700">
          {q || initialStatus !== "All"
            ? "No applications match your search."
            : "No applications yet."}
        </p>
      ) : (
        <ul className="space-y-4">
          {applications.map((application) => (
            <li
              key={application.id}
              className="space-y-2 rounded-lg border border-zinc-300 p-6 shadow-md dark:border-zinc-700"
            >
              <h2 className="text-xl font-semibold">
                <Link
                  href={`/applications/${application.id}`}
                  className="hover:underline"
                >
                  {application.position}
                </Link>
              </h2>

              <p>{application.company}</p>

              <p className="text-sm">Status: {application.status}</p>

              <p className="text-sm text-zinc-600 dark:text-zinc-400">
                Applied: {application.dateApplied}
              </p>
            </li>
          ))}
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
    </section>
  );
}