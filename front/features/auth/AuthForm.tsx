"use client";
import {
  ArrowRight,
  Eye,
  EyeOff,
  LoaderCircle,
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

type Field = "email" | "password" | "confirm";
type FieldErrors = Partial<Record<Field, string>>;

const minPasswordLength = 8;
const title =
  "text-[clamp(36px,3.4vw,54px)] leading-[1.08] font-[680] tracking-[-.055em]";
const linkStyle =
  "rounded-sm font-semibold text-accent underline-offset-4 hover:underline";
const action =
  "inline-flex min-h-13 w-full items-center justify-center gap-2.5 rounded-xl bg-linear-to-r from-[#793ee0] to-[#3263cd] px-4 text-[15px] font-semibold text-white shadow-[0_6px_25px_#09002130] hover:brightness-95";

function AuthField({
  name,
  label,
  placeholder,
  creating,
  error,
  disabled,
}: {
  name: Field;
  label: string;
  placeholder: string;
  creating: boolean;
  error?: string;
  disabled: boolean;
}) {
  const [visible, toggle] = useState(false);
  const password = name !== "email";
  const Icon = password ? LockKeyhole : Mail;
  const showHint = creating && name === "password";
  const emailAutocomplete = creating ? "email" : "username";
  const passwordAutocomplete = creating ? "new-password" : "current-password";
  return (
    <div>
      <label className="mb-2 block text-sm font-[560]" htmlFor={name}>
        {label}
      </label>
      <div
        className={`flex items-center rounded-xl border bg-surface/75 pr-1 pl-4 text-muted transition-colors motion-reduce:transition-none focus-within:ring-3 focus-within:ring-soft ${error ? "border-danger" : "border-line focus-within:border-accent"}`}
      >
        <Icon size={18} aria-hidden />
        <input
          className="h-12.5 flex-1 border-0 bg-transparent px-3 py-0 text-base! outline-none placeholder:text-[15px] placeholder:text-[#aaa2c8]"
          id={name}
          name={name}
          type={password ? (visible ? "text" : "password") : "email"}
          required
          disabled={disabled}
          minLength={password && creating ? minPasswordLength : undefined}
          placeholder={placeholder}
          spellCheck={false}
          autoCapitalize="none"
          autoComplete={password ? passwordAutocomplete : emailAutocomplete}
          aria-invalid={Boolean(error)}
          aria-describedby={
            error ? name + "-error" : showHint ? "password-hint" : undefined
          }
        />
        {password && (
          <button
            type="button"
            className="grid size-11 place-items-center rounded-lg hover:bg-soft hover:text-white"
            disabled={disabled}
            aria-label={
              (visible ? "Hide " : "Show ") +
              (name === "confirm" ? "password confirmation" : "password")
            }
            onClick={() => toggle(!visible)}
          >
            {visible ? (
              <EyeOff size={18} aria-hidden />
            ) : (
              <Eye size={18} aria-hidden />
            )}
          </button>
        )}
      </div>
      {error ? (
        <p className="mt-1.5 text-caption" id={name + "-error"} role="alert">
          {error}
        </p>
      ) : (
        showHint && (
          <p id="password-hint" className="mt-1.5 text-caption">
            Use at least {minPasswordLength} characters.
          </p>
        )
      )}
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
  const [invalid, setInvalid] = useState<FieldErrors>({});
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
    const form = event.currentTarget;
    const fields = new FormData(form);
    const email = String(fields.get("email")).trim();
    const password = String(fields.get("password"));
    const errors: FieldErrors = {};
    if (
      !email ||
      form.querySelector<HTMLInputElement>("#email")?.validity.typeMismatch
    )
      errors.email = "Enter a valid email address.";
    if (!password) errors.password = "Enter your password.";
    else if (creating && password.length < minPasswordLength)
      errors.password = `Use at least ${minPasswordLength} characters.`;
    if (creating && !fields.get("confirm"))
      errors.confirm = "Repeat your password.";
    else if (creating && password !== fields.get("confirm"))
      errors.confirm = "Passwords don’t match. Enter the same password twice.";
    setInvalid(errors);
    setError("");
    const first = Object.keys(errors)[0];
    if (first) {
      // Wait until the input's description points to its validation message.
      requestAnimationFrame(() =>
        form.querySelector<HTMLInputElement>("#" + first)?.focus(),
      );
      return;
    }
    setPending(true);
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
      <div role="status" className="text-ink">
        <MailCheck className="mb-6 text-accent" size={42} aria-hidden />
        <h1 className={title}>Check your email</h1>
        <p className="mt-4 mb-7 text-base">
          Look for a confirmation link at{" "}
          <strong className="font-semibold text-ink">{confirmation}</strong>.
          Open it in this browser to finish signing up.
        </p>
        <Link className={action} href={{ pathname: "/login", query }}>
          Back to sign in <ArrowRight size={18} aria-hidden />
        </Link>
      </div>
    );

  return (
    <>
      <h1 className={title}>{creating ? "Create account" : "Sign in"}</h1>
      <p className="mt-3 text-[15px] leading-relaxed max-[360px]:text-sm">
        {creating
          ? "Book tickets and host events with one account."
          : "Access your tickets and manage your events."}
      </p>
      <form
        className="mt-6 grid grid-cols-1 gap-4 min-[901px]:mt-9 min-[901px]:gap-6"
        aria-busy={pending}
        method="post"
        noValidate
        onSubmit={submit}
        onInput={(event) => {
          if (!(event.target instanceof HTMLInputElement)) return;
          const name = event.target.name as Field;
          setError("");
          if (!invalid[name] && !(name === "password" && invalid.confirm))
            return;
          setInvalid((old) => ({
            ...old,
            [name]: undefined,
            ...(name === "password" && { confirm: undefined }),
          }));
        }}
      >
        <AuthField
          name="email"
          label="Email address"
          placeholder="you@example.com"
          creating={creating}
          error={invalid.email}
          disabled={pending}
        />
        <AuthField
          name="password"
          label="Password"
          placeholder={creating ? "Choose a password" : "Enter your password"}
          creating={creating}
          error={invalid.password}
          disabled={pending}
        />
        {creating && (
          <AuthField
            name="confirm"
            label="Confirm password"
            placeholder="Repeat your password"
            creating
            error={invalid.confirm}
            disabled={pending}
          />
        )}
        {error && <p role="alert">{error}</p>}
        <button type="submit" className={`${action} mt-1`} disabled={pending}>
          <span aria-live="polite">
            {pending
              ? creating
                ? "Creating account…"
                : "Signing in…"
              : creating
                ? "Create account"
                : "Sign in"}
          </span>
          {pending ? (
            <LoaderCircle
              className="motion-safe:animate-spin"
              size={18}
              aria-hidden
            />
          ) : (
            <ArrowRight size={18} aria-hidden />
          )}
        </button>
      </form>
      <p className="mt-5 border-t border-white/12 pt-5 text-center min-[901px]:mt-7 min-[901px]:pt-6">
        {creating ? "Already have an account?" : "Don’t have an account?"}{" "}
        <Link
          className={linkStyle}
          href={{ pathname: creating ? "/login" : "/register", query }}
        >
          {creating ? "Sign in" : "Create account"}
        </Link>
      </p>
    </>
  );
}
