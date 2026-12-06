import Link from "next/link";
import { getFollowUpApplications } from "../../lib/data";
import { getFollowUpState } from "../../lib/follow-up";
import FollowUpFlag from "./follow-up-flag";

// Server component: shows only follow-ups that need attention.
export default async function FollowUpList() {
  const applications = await getFollowUpApplications();

  // Keep overdue, due-today, and due-soon items only.
  const urgent = applications.filter((application) => {
    const state = getFollowUpState(
      application.followUpDate,
      application.status
    );
    return state === "overdue" || state === "today" || state === "soon";
  });

  if (urgent.length === 0) {
    return (
      <p className="rounded-lg border border-zinc-300 p-6 dark:border-zinc-700">
        No follow-ups need attention right now.
      </p>
    );
  }

  return (
    <ul className="space-y-3">
      {urgent.map((application) => (
        <li
          key={application.id}
          className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-zinc-300 p-4 dark:border-zinc-700"
        >
          <div>
            <Link
              href={`/applications/${application.id}`}
              className="font-semibold hover:underline"
            >
              {application.position}
            </Link>
            <p className="text-sm text-zinc-600 dark:text-zinc-400">
              {application.company} · Follow up: {application.followUpDate}
            </p>
          </div>
          <FollowUpFlag
            followUpDate={application.followUpDate}
            status={application.status}
          />
        </li>
      ))}
    </ul>
  );
}