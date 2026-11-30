import { connectToDatabase } from "./db";
import type { Application } from "./definitions";
import ApplicationModel from "./models";
import { isValidObjectId } from "./utils";
import { getUserId } from "./session";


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
  }));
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
  };
}