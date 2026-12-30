import { AuthForm } from "@/features/auth/AuthForm";

export const metadata = { title: "Sign in" };

export default async function Page({ searchParams }: PageProps<"/login">) {
  const { next, code, error } = await searchParams;
  return (
    <AuthForm
      mode="login"
      next={typeof next === "string" ? next : "/"}
      callback={Boolean(code || error)}
    />
  );
}
