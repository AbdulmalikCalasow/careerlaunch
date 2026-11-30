import { auth } from "../../auth";

// Return the signed-in user's ID, or null when signed out.
export async function getUserId(): Promise<string | null> {
  const session = await auth();
  return session?.user?.id ?? null;
}