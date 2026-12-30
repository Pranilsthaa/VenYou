const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

export async function browserAuth() {
  if (!url || !key) return null;
  const { createBrowserClient } = await import("@supabase/ssr");
  return createBrowserClient(url, key).auth;
}
