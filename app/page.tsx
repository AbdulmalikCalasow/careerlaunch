import { redirect } from "next/navigation";
import AuthButtons from "@/app/ui/auth-buttons";
import { auth } from "@/auth";

// Always check the session on each request.
export const dynamic = "force-dynamic";

// Page title and description for search results and browser tabs.
export const metadata = {
  title: { absolute: "CareerLaunch | Job application tracker" },
  description:
    "Search jobs, save opportunities, and track every application in one place.",
};

// Three short feature blurbs for the landing page.
const FEATURES = [
  {
    title: "Search jobs",
    text: "Find openings from live job listings and save the ones you like with one click.",
  },
  {
    title: "Track applications",
    text: "Record each application with its status, notes, and the link to the posting.",
  },
  {
    title: "Never miss a follow-up",
    text: "Set follow-up dates and see overdue or upcoming ones flagged on your dashboard.",
  },
];

// Landing page for visitors. Signed-in users go straight to the dashboard.
export default async function Home() {
  const session = await auth();

  if (session?.user) {
    redirect("/dashboard");
  }

  return (
    <main className="mx-auto w-full max-w-5xl space-y-16 px-4 py-16">
      <section className="space-y-6">
        <h1 className="text-4xl font-bold tracking-tight sm:text-5xl">
          CareerLaunch
        </h1>
        <p className="max-w-2xl text-lg text-zinc-600 dark:text-zinc-400">
          Search jobs, save opportunities, and track every application in one
          place. Sign in to get started.
        </p>
        <AuthButtons />
      </section>

      <section aria-labelledby="features-heading" className="space-y-6">
        <h2 id="features-heading" className="text-2xl font-semibold">
          What you can do
        </h2>
        <ul className="grid grid-cols-1 gap-4 md:grid-cols-3">
          {FEATURES.map((feature) => (
            <li
              key={feature.title}
              className="rounded-lg border border-zinc-300 p-6 dark:border-zinc-700"
            >
              <h3 className="font-semibold">{feature.title}</h3>
              <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400">
                {feature.text}
              </p>
            </li>
          ))}
        </ul>
      </section>

      <footer className="border-t border-zinc-300 pt-6 text-sm text-zinc-600 dark:border-zinc-700 dark:text-zinc-400">
        CSI 246 Web Development IV final project
      </footer>
    </main>
  );
}