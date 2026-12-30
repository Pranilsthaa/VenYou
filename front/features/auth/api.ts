import { browserAuth } from "@/shared/api/session";

async function requireAuth() {
  const auth = await browserAuth();
  if (!auth) throw new Error("Sign-in is not configured.");
  return auth;
}

type Credentials = { email: string; password: string };

export async function signIn(credentials: Credentials) {
  const auth = await requireAuth();
  const { data, error } = await auth.signInWithPassword(credentials);
  if (error?.code === "email_not_confirmed")
    throw new Error("Confirm your email before signing in.");
  if (error?.status === 429)
    throw new Error("Too many attempts. Try again later.");
  if (error || !data.session)
    throw new Error("Sign-in failed. Check your email and password.");
}

export async function register(credentials: Credentials) {
  const auth = await requireAuth();
  const { data, error } = await auth.signUp({
    ...credentials,
    options: { emailRedirectTo: window.location.origin + "/login" },
  });
  if (error?.status === 429)
    throw new Error("Too many requests. Try again later.");
  if (error?.code === "weak_password")
    throw new Error("Choose a stronger password.");
  if (error)
    throw new Error(
      "Could not create your account. Check your details or try signing in.",
    );
  return Boolean(data.session);
}

export async function confirmedSession() {
  // The Supabase browser client processes the PKCE callback on initialization.
  const auth = await requireAuth();
  const { data } = await auth.getSession();
  return Boolean(data.session);
}

export async function signOut() {
  const auth = await requireAuth();
  const { error } = await auth.signOut();
  if (error) throw new Error("Could not sign out. Try again.");
}
