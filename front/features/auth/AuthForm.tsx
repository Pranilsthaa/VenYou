"use client";
import {
  ArrowRight,
  Eye,
  EyeOff,
  LockKeyhole,
  Mail,
  MailCheck,
} from "lucide-react";
import Link from "next/link";
import { useEffect, useState, type FormEvent } from "react";
import { confirmedSession, register, signIn } from "./api";

function enter(next: string) {
  const destination = new URL("/", window.location.origin);
  // Assign only a local pathname and its search string, never an arbitrary URL.
  if (/^\/(?![/\\])/.test(next)) {
    const separator = next.indexOf("?");
    destination.pathname = separator === -1 ? next : next.slice(0, separator);
    destination.search = separator === -1 ? "" : next.slice(separator);
  }
  window.location.replace(destination);
}

const fieldClass =
  "flex items-center rounded-[10px] border border-line pr-1 pl-3.75 text-muted shadow-panel focus-within:border-action focus-within:ring-3 focus-within:ring-soft";
const inputClass =
  "h-12.5 flex-1 border-0 bg-transparent px-3 py-0 text-base! outline-none placeholder:text-sm";

function Password({
  confirm = false,
  creating,
}: {
  confirm?: boolean;
  creating: boolean;
}) {
  const [visible, toggle] = useState(false);
  const label = confirm ? "Confirm password" : "Password";
  return (
    <div>
      <label
        className="mb-2.25 block text-sm font-[570]"
        htmlFor={confirm ? "confirm" : "password"}
      >
        {label}
      </label>
      <div className={fieldClass}>
        <LockKeyhole aria-hidden size={18} />
        <input
          className={inputClass}
          id={confirm ? "confirm" : "password"}
          name={confirm ? "confirm" : "password"}
          type={visible ? "text" : "password"}
          required
          minLength={creating ? 8 : undefined}
          placeholder={
            confirm
              ? "Repeat your password"
              : creating
                ? "At least 8 characters"
                : "Enter your password"
          }
          autoComplete={creating ? "new-password" : "current-password"}
        />
        <button
          className="grid size-10.5 place-items-center rounded-lg hover:bg-soft hover:text-accent"
          type="button"
          aria-label={
            (visible ? "Hide " : "Show ") +
            (confirm ? "password confirmation" : "password")
          }
          onClick={() => toggle(!visible)}
        >
          {visible ? <EyeOff size={18} /> : <Eye size={18} />}
        </button>
      </div>
    </div>
  );
}

export function AuthForm({
  mode,
  next,
  callback = false,
}: {
  mode: "login" | "register";
  next: string;
  callback?: boolean;
}) {
  const creating = mode === "register";
  const [pending, setPending] = useState(callback);
  const [error, setError] = useState("");
  const [confirmation, setConfirmation] = useState("");
  const query = next === "/" ? {} : { next };

  useEffect(() => {
    if (!callback) return;
    let active = true;
    void confirmedSession()
      .catch(() => false)
      .then((confirmed) => {
        if (!active) return;
        if (confirmed) return enter(next);
        setError(
          "This link could not sign you in. Try signing in with your email and password.",
        );
        setPending(false);
      });
    return () => {
      active = false;
    };
  }, [callback, next]);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending) return;
    const form = new FormData(event.currentTarget);
    const email = String(form.get("email")).trim();
    const password = String(form.get("password"));
    if (creating && password !== form.get("confirm")) {
      event.currentTarget.querySelector<HTMLInputElement>("#confirm")?.focus();
      setError("Passwords don’t match. Enter the same password twice.");
      return;
    }
    setPending(true);
    setError("");
    try {
      if (creating) {
        const signedIn = await register({ email, password });
        if (!signedIn) {
          setConfirmation(email);
          return;
        }
      } else {
        await signIn({ email, password });
      }
      enter(next);
    } catch (e) {
      setError(
        e instanceof Error ? e.message : "Could not connect. Try again.",
      );
      setPending(false);
    }
  }

  if (confirmation)
    return (
      <>
        <MailCheck className="mb-5.5 text-accent" size={40} aria-hidden />
        <h1>Check your email</h1>
        <p className="mt-3 mb-5 text-[15px]">
          Look for a confirmation link at {confirmation}. Open it in this
          browser to finish signing up.
        </p>
        <Link href={{ pathname: "/login", query }}>Back to sign in</Link>
      </>
    );

  return (
    <>
      <h1>{creating ? "Create your account" : "Welcome back"}</h1>
      <p className="mt-3 text-[15px] leading-[1.55]">
        {creating
          ? "Discover events and keep your tickets in one place."
          : "Sign in to manage your events and tickets."}
      </p>
      <form
        className="mt-6.5 mb-5 grid grid-cols-1 gap-4 min-[801px]:mt-8.5 min-[801px]:mb-6 min-[801px]:gap-5.5"
        aria-busy={pending}
        method="post"
        onSubmit={submit}
      >
        <div>
          <label className="mb-2.25 block text-sm font-[570]" htmlFor="email">
            Email address
          </label>
          <div className={fieldClass}>
            <Mail size={18} aria-hidden />
            <input
              className={inputClass}
              type="email"
              id="email"
              name="email"
              spellCheck={false}
              placeholder="you@example.com"
              required
              autoComplete="username"
            />
          </div>
        </div>
        <Password creating={creating} />
        {creating && <Password creating confirm />}
        {error && <p role="alert">{error}</p>}
        <button
          type="submit"
          className="mt-1.5 inline-flex min-h-12.5 items-center justify-center gap-3 rounded-[10px] bg-action text-[15px] font-semibold text-surface enabled:hover:bg-action-hover"
          disabled={pending}
        >
          {pending
            ? creating
              ? "Creating account…"
              : "Signing in…"
            : creating
              ? "Create account"
              : "Sign in"}
          <ArrowRight size={18} aria-hidden />
        </button>
      </form>
      <p className="text-center">
        {creating ? "Already have an account?" : "Don’t have an account?"}{" "}
        {creating ? (
          <Link href={{ pathname: "/login", query }}>Sign in</Link>
        ) : (
          <Link href={{ pathname: "/register", query }}>Create account</Link>
        )}
      </p>
    </>
  );
}
