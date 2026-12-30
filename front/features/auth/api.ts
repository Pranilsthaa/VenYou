import { browserAuth } from "@/shared/api/session";

async function requireAuth() {
  const auth = await browserAuth();
  if (!auth) throw new Error("Sign-in is not configured.");
  return auth;
}

export async function signIn(form: FormData) {
  const auth = await requireAuth();
  const { data, error } = await auth.signInWithPassword({
    email: String(form.get("email")).trim(),
    password: String(form.get("password")),
  });
  if (error || !data.session)
    throw new Error("Sign-in failed. Check your email and password.");
}

export async function signOut() {
  const auth = await requireAuth();
  const { error } = await auth.signOut();
  if (error) throw new Error("Could not sign out. Try again.");
}
