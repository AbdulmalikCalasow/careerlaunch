import { auth, signIn, signOut } from "@/auth";

// Shared look for every button: size, focus ring, and hand cursor.
const baseButton =
  "inline-flex cursor-pointer items-center justify-center rounded-md px-5 py-2.5 text-sm font-semibold shadow-sm transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600";

export default async function AuthButtons() {
  const session = await auth();

  // Signed-in view: user name and a sign-out button.
  if (session?.user) {
    return (
      <div className="flex items-center gap-3">
        <span className="text-sm">
          {session.user.name ?? session.user.email}
        </span>
        <form
          action={async () => {
            "use server";
            await signOut({ redirectTo: "/" });
          }}
        >
          <button
            type="submit"
            className={`${baseButton} border border-zinc-300 bg-white text-zinc-900 hover:bg-zinc-100 dark:border-zinc-600 dark:bg-zinc-900 dark:text-zinc-100 dark:hover:bg-zinc-800`}
          >
            Sign out
          </button>
        </form>
      </div>
    );
  }

  // Signed-out view: one button per provider, both sent to the dashboard.
  return (
    <div className="flex flex-wrap gap-3">
      <form
        action={async () => {
          "use server";
          await signIn("github", { redirectTo: "/dashboard" });
        }}
      >
        <button
          type="submit"
          className={`${baseButton} bg-zinc-900 text-white hover:bg-zinc-700 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-300`}
        >
          Continue with GitHub
        </button>
      </form>
      <form
        action={async () => {
          "use server";
          await signIn("google", { redirectTo: "/dashboard" });
        }}
      >
        <button
          type="submit"
          className={`${baseButton} border border-zinc-300 bg-white text-zinc-900 hover:bg-zinc-100 dark:border-zinc-600 dark:bg-zinc-900 dark:text-zinc-100 dark:hover:bg-zinc-800`}
        >
          Continue with Google
        </button>
      </form>
    </div>
  );
}