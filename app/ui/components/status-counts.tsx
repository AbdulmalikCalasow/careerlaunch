import Link from "next/link";
import { getStatusCounts } from "../../lib/data";
import { APPLICATION_STATUSES } from "../../lib/definitions";

// Server component: loads the counts and shows one card per status.
export default async function StatusCounts() {
  const counts = await getStatusCounts();

  return (
    <ul className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
      {APPLICATION_STATUSES.map((status) => (
        <li key={status}>
          {/* Each card opens the applications list filtered by this status. */}
          <Link
            href={`/applications?status=${status}`}
            className="block rounded-lg border border-zinc-300 p-4 hover:bg-zinc-100 dark:border-zinc-700 dark:hover:bg-zinc-800"
          >
            <p className="text-3xl font-bold">{counts[status]}</p>
            <p className="text-sm text-zinc-600 dark:text-zinc-400">
              {status}
            </p>
          </Link>
        </li>
      ))}
    </ul>
  );
}