import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { getUserId } from "../lib/session";
import StatusCounts from "../ui/components/status-counts";
import FollowUpList from "../ui/components/follow-up-list";
import {
  CountsSkeleton,
  FollowUpsSkeleton,
} from "../ui/components/dashboard-skeletons";

// Sets the browser tab title.
export const metadata = { title: "Dashboard" };

export default async function DashboardPage() {
  // Protected page: signed-out visitors go back to the home page.
  const userId = await getUserId();
  if (!userId) redirect("/");

  return (
    <main className="mx-auto w-full max-w-4xl space-y-8 px-4 py-10">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-3xl font-bold">Dashboard</h1>
        <div className="flex gap-4">
          <Link href="/jobs" className="underline">
            Find jobs
          </Link>
          <Link href="/applications" className="underline">
            All applications
          </Link>
        </div>
      </header>

      {/* Each section loads on its own behind a skeleton. */}
      <section aria-labelledby="counts-heading" className="space-y-3">
        <h2 id="counts-heading" className="text-xl font-semibold">
          Applications by status
        </h2>
        <Suspense fallback={<CountsSkeleton />}>
          <StatusCounts />
        </Suspense>
      </section>

      <section aria-labelledby="followups-heading" className="space-y-3">
        <h2 id="followups-heading" className="text-xl font-semibold">
          Follow-ups
        </h2>
        <Suspense fallback={<FollowUpsSkeleton />}>
          <FollowUpList />
        </Suspense>
      </section>
    </main>
  );
}