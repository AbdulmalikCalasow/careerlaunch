import type { Metadata } from "next";
import Link from "next/link";
import { Geist, Geist_Mono } from "next/font/google";
import { auth, signOut } from "@/auth";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

// Default title for the site. The template adds "| CareerLaunch" to every page title.
export const metadata: Metadata = {
  title: { default: "CareerLaunch", template: "%s | CareerLaunch" },
  description: "Search jobs and track your applications in one place.",
};

export default async function RootLayout({ children }: LayoutProps<"/">) {
  const session = await auth();
  const user = session?.user;

  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col">
        {/* Shared navigation displayed on every page. */}
        <header className="border-b border-zinc-200 dark:border-zinc-800">
          <nav
            aria-label="Main navigation"
            className="mx-auto flex w-full max-w-5xl flex-wrap items-center justify-between gap-4 px-4 py-4"
          >
            <Link
              href="/"
              aria-label="CareerLaunch home"
              className="text-lg font-semibold tracking-tight"
            >
              CareerLaunch
            </Link>

            {/* Links and account info appear only when signed in. */}
            {user && (
              <div className="flex flex-wrap items-center gap-5 text-sm font-medium">
                <Link
                  href="/dashboard"
                  className="text-zinc-600 hover:text-zinc-950 dark:text-zinc-400 dark:hover:text-white"
                >
                  Dashboard
                </Link>

                <Link
                  href="/jobs"
                  className="text-zinc-600 hover:text-zinc-950 dark:text-zinc-400 dark:hover:text-white"
                >
                  Find jobs
                </Link>

                <Link
                  href="/applications"
                  className="text-zinc-600 hover:text-zinc-950 dark:text-zinc-400 dark:hover:text-white"
                >
                  Applications
                </Link>

                <Link
                  href="/applications/new"
                  className="rounded-md bg-blue-700 px-3 py-2 text-white hover:bg-blue-800"
                >
                  + Add application
                </Link>

                <span className="text-zinc-500 dark:text-zinc-400">
                  {user.name ?? user.email}
                </span>

                <form
                  action={async () => {
                    "use server";
                    await signOut({ redirectTo: "/" });
                  }}
                >
                  <button
                    type="submit"
                    className="cursor-pointer rounded-md border border-zinc-300 px-3 py-2 text-zinc-700 hover:bg-zinc-100 dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-800"                  >
                    Sign out
                  </button>
                </form>
              </div>
            )}
          </nav>
        </header>

        {/* Render the current page below the navigation. */}
        {children}
      </body>
    </html>
  );
}