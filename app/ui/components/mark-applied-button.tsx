"use client";

import { useActionState } from "react";
import { markAsApplied, type MarkAppliedState } from "../../lib/job-actions";

type MarkAppliedButtonProps = {
  applicationId: string;
};

export default function MarkAppliedButton({
  applicationId,
}: MarkAppliedButtonProps) {
  const [state, formAction, pending] = useActionState<
    MarkAppliedState,
    FormData
  >(markAsApplied.bind(null, applicationId), {});

  return (
    <form action={formAction} className="flex flex-wrap items-center gap-3">
      <button
        type="submit"
        disabled={pending}
        className="rounded-md border border-blue-700 px-4 py-2 font-medium text-blue-700 hover:bg-blue-50 disabled:cursor-not-allowed disabled:opacity-60 dark:text-blue-300 dark:hover:bg-zinc-800"
      >
        {pending ? "Updating..." : "I applied: mark as Applied"}
      </button>

      {state.message && (
        <p role="alert" className="text-sm text-red-700 dark:text-red-300">
          {state.message}
        </p>
      )}
    </form>
  );
}