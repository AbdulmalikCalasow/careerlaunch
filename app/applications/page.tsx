import Link from "next/link";
import ApplicationList from "../ui/components/application-list";
import { getApplicationsPage } from "../lib/data";
import {
  APPLICATION_STATUSES,
  type ApplicationStatus,
} from "../lib/definitions";

type ApplicationsPageProps = {
  searchParams: Promise<{
    status?: string | string[];
    q?: string | string[];
    page?: string | string[];
  }>;
};

// Take the first value if a query parameter is repeated.
function first(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value;
}

export const metadata = { title: "My Applications" };

// Fetch one page of applications using the URL's search, status, and page.
export default async function ApplicationsPage({
  searchParams,
}: ApplicationsPageProps) {
  const params = await searchParams;
  const status = first(params.status);
  const q = first(params.q) ?? "";
  const requestedPage = Number(first(params.page)) || 1;

  // Accept only recognized statuses; otherwise show everything.
  const initialStatus: ApplicationStatus | "All" =
    APPLICATION_STATUSES.find((value) => value === status) ?? "All";

  const { applications, total, totalPages, page } = await getApplicationsPage({
    q,
    status: initialStatus,
    page: requestedPage,
  });

  return (
    <main className="mx-auto w-full max-w-4xl space-y-6 px-4 py-10">
      <header className="space-y-2">
        <h1 className="text-3xl font-bold">Job Applications</h1>

        <p className="text-zinc-600 dark:text-zinc-400">
          Track your applications and their progress.
        </p>
      </header>

      <Link
        href="/applications/new"
        className="inline-block rounded-md bg-blue-700 px-4 py-2 font-medium text-white hover:bg-blue-800"
      >
        Add application
      </Link>

      <ApplicationList
        applications={applications}
        initialStatus={initialStatus}
        q={q}
        total={total}
        page={page}
        totalPages={totalPages}
      />
    </main>
  );
}