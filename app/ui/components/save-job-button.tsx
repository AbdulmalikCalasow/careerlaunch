"use client";

import { useActionState } from "react";
import { saveJob, type SaveJobState } from "../../lib/job-actions";

type SaveJobButtonProps = {
  company: string;
  position: string;
  jobUrl: string;
  alreadySaved: boolean;
};

export default function SaveJobButton({
  company,
  position,
  jobUrl,
  alreadySaved,
}: SaveJobButtonProps) {
  const [state, formAction, pending] = useActionState<SaveJobState, FormData>(
    saveJob,
    { status: alreadySaved ? "duplicate" : "idle" }
  );

  const isSaved = state.status === "saved" || state.status === "duplicate";

  return (
    <form action={formAction} className="space-y-1">
      <input type="hidden" name="company" value={company} />
      <input type="hidden" name="position" value={position} />
      <input type="hidden" name="jobUrl" value={jobUrl} />

      <button
        type="submit"
        disabled={pending || isSaved}
        className="rounded-md bg-blue-700 px-3 py-2 text-sm font-medium text-white hover:bg-blue-800 disabled:cursor-not-allowed disabled:opacity-60"
      >
        {pending ? "Saving..." : isSaved ? "Saved" : "Save to tracker"}
      </button>

      {state.status === "error" && state.message && (
        <p role="alert" className="text-sm text-red-700 dark:text-red-300">
          {state.message}
        </p>
      )}
    </form>
  );
}