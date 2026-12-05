import { getTodayDate } from "./validation";
import type { ApplicationStatus } from "./definitions";

// How many days ahead counts as "due soon".
const DUE_SOON_DAYS = 3;

export type FollowUpState = "overdue" | "today" | "soon" | "upcoming" | "none";

// Convert YYYY-MM-DD to a day number so dates can be compared.
function toDayNumber(value: string): number {
  const [year, month, day] = value.split("-").map(Number);
  return Math.floor(Date.UTC(year, month - 1, day) / 86_400_000);
}

// Decide how urgent the follow-up is.
export function getFollowUpState(
  followUpDate: string | undefined,
  status: ApplicationStatus
): FollowUpState {
  // No date, or the application is finished: nothing to flag.
  if (!followUpDate) return "none";
  if (status === "Offer" || status === "Rejected") return "none";

  const difference = toDayNumber(followUpDate) - toDayNumber(getTodayDate());

  if (difference < 0) return "overdue";
  if (difference === 0) return "today";
  if (difference <= DUE_SOON_DAYS) return "soon";
  return "upcoming";
}