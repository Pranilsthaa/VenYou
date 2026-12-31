"use client";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { redirect } from "next/navigation";
import { ArrowLeft, ArrowRight, Check, ImagePlus } from "lucide-react";
import { useSession } from "@/features/auth/useSession";
import { cover } from "@/shared/media";
import { QueryStatus } from "@/shared/queries";
import { useCreateOrganization } from "./api";
import {
  loadDraft,
  saveDraft,
  types,
  validate,
  type Field,
  type Details,
} from "./draft";
import styles from "./setup.module.css";

const steps = ["Organization", "Contact", "Review"];
const labels = {
  name: "Organization name",
  type: "Organization type",
  description: "Description",
  logo: "Logo",
  contactEmail: "Contact email",
  phone: "Phone number",
  city: "City",
  address: "Address",
  website: "Website",
};
const groups: Field[][] = [
  ["name", "type", "description"],
  ["contactEmail", "phone", "city", "address", "website"],
];

export function OrganizerOnboarding() {
  const session = useSession();
  if (!session.data) return <QueryStatus query={session} />;
  if (session.data.membership || session.data.demo) redirect("/");
  return (
    <Setup
      key={session.data.userId}
      id={session.data.userId}
      email={session.data.email}
    />
  );
}

function Setup({ id, email }: { id: string; email: string | null }) {
  const [{ values, step }, setDraft] = useState(() => loadDraft(id, email));
  const [errors, setErrors] = useState<Partial<Record<Field, string>>>({});
  const [busy, setBusy] = useState(false);
  const [saved, setSaved] = useState(true);
  const heading = useRef<HTMLHeadingElement>(null);
  const submitting = useRef(false);
  const create = useCreateOrganization(id);
  const locked = busy || create.isPending;
  useEffect(() => {
    heading.current?.focus();
  }, [step]);
  function change(next: Details, index = step) {
    setSaved(saveDraft(id, next, index));
    setDraft({ values: next, step: index });
  }
  function update(key: Field, value: string) {
    setErrors((old) => ({ ...old, [key]: undefined }));
    change({ ...values, [key]: value });
  }
  function go(index: number) {
    create.reset();
    setErrors({});
    change(values, index);
  }
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (locked || submitting.current) return;
    const invalid = validate(values);
    for (let i = 0; i <= Math.min(step, 1); i++) {
      const field = groups[i].find((key) => invalid[key]);
      if (field) {
        if (i !== step) change(values, i);
        setErrors(
          Object.fromEntries(groups[i].map((key) => [key, invalid[key]])),
        );
        requestAnimationFrame(() => document.getElementById(field)?.focus());
        return;
      }
    }
    if (step < 2) {
      go(step + 1);
      return;
    }
    submitting.current = true;
    try {
      await create.mutateAsync(values);
    } catch {
      /* Mutation feedback appears in the form. */
    } finally {
      submitting.current = false;
    }
  }
  function field(
    key: Field,
    options: {
      optional?: boolean;
      placeholder?: string;
      type?: string;
      max?: number;
      autoComplete?: string;
    } = {},
  ) {
    const props = {
      disabled: busy,
      id: key,
      name: key,
      required: !options.optional,
      value: values[key],
      "aria-invalid": !!errors[key],
      "aria-describedby": errors[key] ? key + "-error" : undefined,
      onChange: (
        e: React.ChangeEvent<
          HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement
        >,
      ) => update(key, e.target.value),
    };
    return (
      <div className={styles.field}>
        <label htmlFor={key}>
          {labels[key]}
          {options.optional && <span> (optional)</span>}
        </label>
        {key === "type" ? (
          <select {...props}>
            <option value="">Choose a type</option>
            {types.map((type) => (
              <option key={type}>{type}</option>
            ))}
          </select>
        ) : key === "description" ? (
          <textarea
            {...props}
            rows={3}
            maxLength={500}
            placeholder="What kind of events do you host?"
          />
        ) : (
          <input
            {...props}
            type={options.type}
            autoComplete={options.autoComplete}
            maxLength={options.max ?? 100}
            placeholder={options.placeholder}
          />
        )}
        {errors[key] && (
          <span id={key + "-error"} role="alert">
            {errors[key]}
          </span>
        )}
      </div>
    );
  }
  return (
    <div className={styles.setup}>
      <ol aria-label="Setup progress">
        {steps.map((name, i) => (
          <li
            key={name}
            aria-current={i === step ? "step" : undefined}
            data-done={i < step}
          >
            <b>{i < step ? <Check size={16} /> : i + 1}</b>
            {name}
          </li>
        ))}
      </ol>
      <form noValidate onSubmit={submit} aria-busy={locked}>
        <div>
          <h1 ref={heading} tabIndex={-1}>
            {
              [
                "Create your organization",
                "Contact and location",
                "Review your organization",
              ][step]
            }
          </h1>
          <p>
            {
              [
                "Set up your event workspace. You’ll keep your tickets and buyer account.",
                "Where is your organization based, and how can people reach you?",
                "You’ll be the owner. You can belong to one organization at a time.",
              ][step]
            }
          </p>
        </div>
        {step === 0 && (
          <>
            {field("name", {
              placeholder: "e.g. Kathmandu Arts Collective",
              autoComplete: "organization",
            })}
            {field("type")}
            {field("description", { optional: true })}
            <div className={styles.field}>
              <label htmlFor={values.logo ? undefined : "logo"}>
                Logo <span>(optional)</span>
              </label>
              <div className="row">
                {values.logo ? (
                  <img
                    src={"data:image/jpeg;base64," + values.logo}
                    alt="Organization logo"
                  />
                ) : (
                  <ImagePlus aria-hidden size={24} />
                )}
                {!values.logo && (
                  <input
                    id="logo"
                    type="file"
                    accept="image/*"
                    disabled={busy}
                    onChange={async (e) => {
                      const file = e.target.files?.[0];
                      if (!file) return;
                      e.target.value = "";
                      setBusy(true);
                      try {
                        update("logo", (await cover(file)) ?? "");
                      } catch {
                        setErrors({
                          ...errors,
                          logo: "Choose a readable image under 8 MB.",
                        });
                      } finally {
                        setBusy(false);
                      }
                    }}
                  />
                )}
                {values.logo && (
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => update("logo", "")}
                  >
                    Remove
                  </button>
                )}
              </div>
              {errors.logo && <span role="alert">{errors.logo}</span>}
            </div>
          </>
        )}
        {step === 1 && (
          <>
            {field("contactEmail", {
              type: "email",
              autoComplete: "email",
              max: 254,
            })}
            <div className={styles.pair}>
              {field("phone", {
                type: "tel",
                placeholder: "+977 9812345678",
                autoComplete: "tel",
                max: 25,
              })}
              {field("city", {
                autoComplete: "address-level2",
                placeholder: "Kathmandu",
              })}
            </div>
            {field("address", {
              optional: true,
              autoComplete: "street-address",
              max: 200,
            })}
            {field("website", {
              optional: true,
              type: "url",
              max: 2048,
              placeholder: "https://example.org",
            })}
          </>
        )}
        {step === 2 &&
          groups.map((group, i) => (
            <div className={styles.review} key={i}>
              <div className="row">
                {i === 0 && values.logo && (
                  <img
                    src={"data:image/jpeg;base64," + values.logo}
                    alt="Organization logo"
                  />
                )}
                <h2>{steps[i]}</h2>
                <i />
                <button
                  type="button"
                  disabled={locked}
                  aria-label={"Edit " + steps[i]}
                  onClick={() => go(i)}
                >
                  Edit
                </button>
              </div>
              <dl>
                {group.map(
                  (key) =>
                    values[key].trim() && (
                      <div key={key}>
                        <dt>{labels[key]}</dt>
                        <dd>{values[key].trim().replace(/\s+/g, " ")}</dd>
                      </div>
                    ),
                )}
              </dl>
            </div>
          ))}
        {!saved && (
          <p role="alert">
            This browser couldn’t save your draft. Keep this tab open.
          </p>
        )}
        {create.error && <p role="alert">{create.error.message}</p>}
        <div className={styles.actions}>
          {step > 0 && (
            <button
              type="button"
              disabled={locked}
              onClick={() => go(step - 1)}
            >
              <ArrowLeft size={16} />
              Back
            </button>
          )}
          <i />
          <button
            key={step}
            type="submit"
            className="primary"
            disabled={locked}
          >
            {busy
              ? "Processing…"
              : create.isPending
                ? "Creating…"
                : step === 2
                  ? "Create organization"
                  : "Continue"}
            {step < 2 && <ArrowRight size={16} />}
          </button>
        </div>
      </form>
    </div>
  );
}
