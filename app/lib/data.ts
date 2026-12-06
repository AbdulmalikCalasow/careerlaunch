import { connectToDatabase } from "./db";
import {
  APPLICATION_STATUSES,
  type Application,
  type ApplicationStatus,
} from "./definitions";
import ApplicationModel from "./models";
import { isValidObjectId } from "./utils";
import { getUserId } from "./session";

export const APPLICATIONS_PER_PAGE = 10;

type ApplicationsPageOptions = {
  q?: string;
  status?: ApplicationStatus | "All";
  page?: number;
};

// Escape user text so it is matched literally in a regex.
function escapeRegex(value: string) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

// Get all applications for the signed-in user, newest first.
export async function getApplications(): Promise<Application[]> {
  const userId = await getUserId();
  if (!userId) return [];

  await connectToDatabase();

  const applications = await ApplicationModel.find({ userId })
    .sort({ createdAt: -1, _id: -1 })
    .lean();

  // Convert database values for pages and components.
  return applications.map((application) => ({
    id: application._id.toString(),
    company: application.company,
    position: application.position,
    status: application.status,
    dateApplied: application.dateApplied.toISOString().slice(0, 10),
    notes: application.notes ?? "",
    jobUrl: application.jobUrl ?? "",
    // Send the follow-up date as YYYY-MM-DD, or empty if none.
    followUpDate: application.followUpDate
      ? application.followUpDate.toISOString().slice(0, 10)
      : "",
  }));
}

// Get one page of the signed-in user's applications, with search and status filter.
export async function getApplicationsPage({
  q = "",
  status = "All",
  page = 1,
}: ApplicationsPageOptions = {}) {
  const empty = {
    applications: [] as Application[],
    total: 0,
    totalPages: 1,
    page: 1,
  };

  const userId = await getUserId();
  if (!userId) return empty;

  await connectToDatabase();

  const filter: Record<string, unknown> = { userId };
  if (status !== "All") filter.status = status;

  const term = q.trim().slice(0, 100);
  if (term) {
    const regex = new RegExp(escapeRegex(term), "i");
    filter.$or = [{ company: regex }, { position: regex }, { notes: regex }];
  }

  const total = await ApplicationModel.countDocuments(filter);
  const totalPages = Math.max(1, Math.ceil(total / APPLICATIONS_PER_PAGE));
  const currentPage = Math.min(Math.max(1, Math.floor(page) || 1), totalPages);

  const results = await ApplicationModel.find(filter)
    .sort({ createdAt: -1, _id: -1 })
    .skip((currentPage - 1) * APPLICATIONS_PER_PAGE)
    .limit(APPLICATIONS_PER_PAGE)
    .lean();

  return {
    applications: results.map((application) => ({
      id: application._id.toString(),
      company: application.company,
      position: application.position,
      status: application.status,
      dateApplied: application.dateApplied.toISOString().slice(0, 10),
      notes: application.notes ?? "",
      jobUrl: application.jobUrl ?? "",
      // Send the follow-up date as YYYY-MM-DD, or empty if none.
      followUpDate: application.followUpDate
      ? application.followUpDate.toISOString().slice(0, 10)
      : "",
    })),
    total,
    totalPages,
    page: currentPage,
  };
}

// Get one application by its database ID, only if the user owns it.
export async function getApplicationById(
  id: string
): Promise<Application | null> {
  // Check the ID before connecting to the database.
  if (!isValidObjectId(id)) {
    return null;
  }

  const userId = await getUserId();
  if (!userId) return null;

  await connectToDatabase();

  const application = await ApplicationModel.findOne({
    _id: id,
    userId,
  }).lean();

  if (!application) {
    return null;
  }

  // Convert database values for pages and components.
  return {
    id: application._id.toString(),
    company: application.company,
    position: application.position,
    status: application.status,
    dateApplied: application.dateApplied.toISOString().slice(0, 10),
    notes: application.notes ?? "",
    jobUrl: application.jobUrl ?? "",
    // Send the follow-up date as YYYY-MM-DD, or empty if none.
    followUpDate: application.followUpDate
      ? application.followUpDate.toISOString().slice(0, 10)
      : "",
  };
}

// Get the job links this user already saved, to avoid duplicates.
export async function getSavedJobUrls(): Promise<string[]> {
  const userId = await getUserId();
  if (!userId) return [];

  await connectToDatabase();

  const saved = await ApplicationModel.find({
    userId,
    jobUrl: { $ne: "" },
  })
    .select("jobUrl")
    .lean();

  return saved.map((application) => application.jobUrl);
}

// Count the signed-in user's applications for each status.
export async function getStatusCounts(): Promise<
  Record<ApplicationStatus, number>
> {
  // Start every status at zero so empty statuses still appear.
  const counts = Object.fromEntries(
    APPLICATION_STATUSES.map((status) => [status, 0])
  ) as Record<ApplicationStatus, number>;

  const userId = await getUserId();
  if (!userId) return counts;

  await connectToDatabase();

  // One count per status. find() style queries cast userId the same way as the rest of this file.
  const results = await Promise.all(
    APPLICATION_STATUSES.map((status) =>
      ApplicationModel.countDocuments({ userId, status })
    )
  );

  APPLICATION_STATUSES.forEach((status, index) => {
    counts[status] = results[index];
  });

  return counts;
}

// Get applications that have a follow-up date, soonest first.
export async function getFollowUpApplications(): Promise<Application[]> {
  const userId = await getUserId();
  if (!userId) return [];

  await connectToDatabase();

  const results = await ApplicationModel.find({
    userId,
    followUpDate: { $exists: true, $ne: null },
  })
    .sort({ followUpDate: 1 })
    .limit(100)
    .lean();

  // Same conversion used by the other functions in this file.
  return results.map((application) => ({
    id: application._id.toString(),
    company: application.company,
    position: application.position,
    status: application.status,
    dateApplied: application.dateApplied.toISOString().slice(0, 10),
    notes: application.notes ?? "",
    jobUrl: application.jobUrl ?? "",
    followUpDate: application.followUpDate
      ? application.followUpDate.toISOString().slice(0, 10)
      : "",
  }));
}