"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  APPLICATION_STATUSES,
  type ApplicationStatus,
} from "../../lib/definitions";
import { useDebounce } from "../../lib/use-debounce";

type ApplicationFiltersProps = {
  q: string;
  initialStatus: ApplicationStatus | "All";
};

export default function ApplicationFilters({
  q,
  initialStatus,
}: ApplicationFiltersProps) {
  const router = useRouter();

  // What the user is typing right now
  const [text, setText] = useState(q);
  // Same text, but only updates 400 ms after typing stops
  const debouncedText = useDebounce(text, 400);

  // Update the URL. Page is left out, so every new search starts at page 1.
  function go(query: string, status: ApplicationStatus | "All") {
    const params = new URLSearchParams();
    const trimmed = query.trim();
    if (trimmed) params.set("q", trimmed);
    if (status !== "All") params.set("status", status);
    const qs = params.toString();
    // replace = no new history entry for every search
    router.replace(qs ? `/applications?${qs}` : "/applications", {
      scroll: false,
    });
  }

  // When the debounced text changes, update the URL (skip if it already matches)
  useEffect(() => {
    if (debouncedText.trim() === q) return;
    go(debouncedText, initialStatus);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [debouncedText]);

  const inputClass =
    "rounded-md border border-zinc-300 bg-white px-3 py-2 text-zinc-900 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100";
  const linkButton =
    "rounded-md border border-zinc-300 px-4 py-2 font-medium hover:bg-zinc-100 dark:border-zinc-700 dark:hover:bg-zinc-800";

  return (
    <form
      action="/applications"
      method="get"
      className="flex flex-wrap items-center gap-3"
      // Pressing Enter searches right away instead of waiting
      onSubmit={(e) => {
        e.preventDefault();
        go(text, initialStatus);
      }}
    >
      <label htmlFor="search" className="sr-only">
        Search applications
      </label>
      <input
        id="search"
        name="q"
        type="search"
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder="Search company, position, notes"
        className={`${inputClass} min-w-64 flex-1`}
      />

      <label htmlFor="status-filter" className="font-medium">
        Status:
      </label>
      <select
        id="status-filter"
        name="status"
        defaultValue={initialStatus}
        // Changing the status applies immediately
        onChange={(e) => go(text, e.target.value as ApplicationStatus | "All")}
        className={inputClass}
      >
        <option value="All">All statuses</option>
        {APPLICATION_STATUSES.map((status) => (
          <option key={status} value={status}>
            {status}
          </option>
        ))}
      </select>

      {(text || initialStatus !== "All") && (
        <button
          type="button"
          className={linkButton}
          onClick={() => {
            setText("");
            go("", "All");
          }}
        >
          Clear
        </button>
      )}
    </form>
  );
}