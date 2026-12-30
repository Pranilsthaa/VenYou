import { useActionState } from "react";
import { signIn } from "./api";

export function SignIn({ onSuccess }: { onSuccess: () => void }) {
  const [message, login, pending] = useActionState(
    async (_previous: string, form: FormData) => {
      try {
        await signIn(form);
        onSuccess();
        return "";
      } catch (error) {
        return error instanceof Error ? error.message : "Sign-in failed.";
      }
    },
    "",
  );
  return (
    <main className="sign-in">
      <section>
        <h1>Sign in to VenueOS</h1>
        <form action={login}>
          <label>
            Email
            <input type="email" name="email" autoComplete="username" required />
          </label>
          <label>
            Password
            <input
              type="password"
              name="password"
              autoComplete="current-password"
              required
            />
          </label>
          {message && <p role="alert">{message}</p>}
          <button className="primary" disabled={pending}>
            {pending ? "Signing in…" : "Sign in"}
          </button>
        </form>
      </section>
    </main>
  );
}
