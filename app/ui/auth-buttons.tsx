import { auth, signIn, signOut } from "@/auth";

export default async function AuthButtons() {
  const session = await auth();

  if (session?.user) {
    return (
      <div className="flex items-center gap-3">
        <span className="text-sm">{session.user.name ?? session.user.email}</span>
        <form
          action={async () => {
            "use server";
            await signOut({ redirectTo: "/" });
          }}
        >
          <button className="rounded bg-gray-800 px-4 py-2 text-white">Sign out</button>
        </form>
      </div>
    );
  }

  return (
    <div className="flex gap-3">
      <form
        action={async () => {
          "use server";
          await signIn("github", { redirectTo: "/applications" });
        }}
      >
        <button className="rounded bg-gray-900 px-4 py-2 text-white">Sign in with GitHub</button>
      </form>
      <form
        action={async () => {
          "use server";
          await signIn("google", { redirectTo: "/applications" });
        }}
      >
        <button className="rounded bg-blue-600 px-4 py-2 text-white">Sign in with Google</button>
      </form>
    </div>
  );
}