import { getFollowUpState } from "../../lib/follow-up";
import type { ApplicationStatus } from "../../lib/definitions";

type FollowUpFlagProps = {
  followUpDate?: string;
  status: ApplicationStatus;
};

// Label and color for each state that needs attention.
const FLAGS = {
  overdue: {
    label: "Follow-up overdue",
    className: "bg-red-100 text-red-800 dark:bg-red-950 dark:text-red-200",
  },
  today: {
    label: "Follow up today",
    className:
      "bg-amber-100 text-amber-900 dark:bg-amber-950 dark:text-amber-200",
  },
  soon: {
    label: "Follow-up due soon",
    className:
      "bg-amber-100 text-amber-900 dark:bg-amber-950 dark:text-amber-200",
  },
} as const;

export default function FollowUpFlag({
  followUpDate,
  status,
}: FollowUpFlagProps) {
  const state = getFollowUpState(followUpDate, status);

  // Upcoming or no follow-up: show no flag.
  if (state !== "overdue" && state !== "today" && state !== "soon") {
    return null;
  }

  const flag = FLAGS[state];

  return (
    <span
      className={`inline-block rounded-full px-3 py-1 text-sm font-medium ${flag.className}`}
    >
      {flag.label}
    </span>
  );
}