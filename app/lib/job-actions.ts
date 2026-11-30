"use server";

import { revalidatePath } from "next/cache";
import { connectToDatabase } from "./db";
import ApplicationModel from "./models";
import { getUserId } from "./session";
import { getTodayDate } from "./validation";
import { isValidObjectId } from "./utils";

export type SaveJobState = {
  status: "idle" | "saved" | "duplicate" | "error";
  message?: string;
};

// Save a found job to the user's tracker with the Saved status.
export async function saveJob(
  _previousState: SaveJobState,
  formData: FormData
): Promise<SaveJobState> {
  const getText = (name: string): string => {
    const value = formData.get(name);
    return typeof value === "string" ? value.trim() : "";
  };

  const company = getText("company").slice(0, 100);
  const position = getText("position").slice(0, 100);
  const jobUrl = getText("jobUrl");

  if (!company || !position || !/^https?:\/\//i.test(jobUrl) || jobUrl.length > 500) {
    return { status: "error", message: "This job cannot be saved." };
  }

  const userId = await getUserId();
  if (!userId) {
    return { status: "error", message: "Please sign in again." };
  }

  try {
    await connectToDatabase();

    const existing = await ApplicationModel.exists({ userId, jobUrl });
    if (existing) {
      return { status: "duplicate", message: "Already in your tracker." };
    }

    await ApplicationModel.create({
      userId,
      company,
      position,
      status: "Saved",
      dateApplied: new Date(`${getTodayDate()}T00:00:00.000Z`),
      notes: "",
      jobUrl,
    });
  } catch (error) {
    console.error("Failed to save job:", error);
    return { status: "error", message: "Unable to save. Try again." };
  }

  revalidatePath("/applications");
  return { status: "saved", message: "Saved to tracker." };
}

export type MarkAppliedState = {
  message?: string;
};

// Move a saved job to Applied, dated today. Only the owner's record changes.
export async function markAsApplied(
  id: string,
  _previousState: MarkAppliedState,
  _formData: FormData
): Promise<MarkAppliedState> {
  if (!isValidObjectId(id)) {
    return { message: "Invalid application ID." };
  }

  const userId = await getUserId();
  if (!userId) {
    return { message: "Please sign in again." };
  }

  try {
    await connectToDatabase();

    const updated = await ApplicationModel.findOneAndUpdate(
      { _id: id, userId, status: "Saved" },
      {
        status: "Applied",
        dateApplied: new Date(`${getTodayDate()}T00:00:00.000Z`),
      },
      { runValidators: true }
    );

    if (!updated) {
      return { message: "This job is no longer marked as Saved." };
    }
  } catch (error) {
    console.error("Failed to mark application as applied:", error);
    return { message: "Unable to update. Please try again." };
  }

  revalidatePath("/applications");
  revalidatePath(`/applications/${id}`);
  return {};
}