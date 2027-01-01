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
import { Button } from "@/shared/ui";
const fields =
  "grid min-w-0 gap-2 max-[621px]:gap-1.25 [&_input]:w-full [&_label_span]:font-normal [&_label_span]:text-muted";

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
      <div className={fields}>
        <label className="block" htmlFor={key}>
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
            className="resize-y max-[621px]:h-19"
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
            spellCheck={
              options.type === "email" || options.type === "url"
                ? false
                : undefined
            }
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
    <div className="mx-auto my-2 max-w-[636px]">
      <ol
        className="mb-6.5 flex items-center gap-3.5 max-[621px]:mb-4.5 max-[621px]:gap-1.5"
        aria-label="Setup progress"
      >
        {steps.map((name, i) => (
          <li
            key={name}
            className="group flex items-center gap-2.25 text-caption font-[580] text-muted not-last:flex-1 not-last:after:ml-1.5 not-last:after:h-px not-last:after:flex-1 not-last:after:bg-line aria-[current=step]:text-accent data-[done=true]:text-accent max-[621px]:gap-1 max-[621px]:text-[11px]"
            aria-current={i === step ? "step" : undefined}
            data-done={i < step}
          >
            <b className="grid size-7.5 shrink-0 place-items-center rounded-full border border-line bg-surface group-aria-[current=step]:border-action group-aria-[current=step]:bg-action group-aria-[current=step]:text-night group-data-[done=true]:border-transparent group-data-[done=true]:bg-soft max-[621px]:size-5.5">
              {i < step ? <Check size={16} /> : i + 1}
            </b>
            {name}
          </li>
        ))}
      </ol>
      <form
        className="panel grid grid-cols-1 items-start gap-5.5 p-8 max-[621px]:gap-3.5 max-[621px]:px-4 max-[621px]:py-4.5 [&_img]:size-12 [&_img]:rounded-lg [&_img]:object-contain"
        noValidate
        onSubmit={submit}
        aria-busy={locked}
      >
        <div>
          <h1
            className="text-[25px] outline-none max-[621px]:text-[21px]"
            ref={heading}
            tabIndex={-1}
          >
            {
              [
                "Create your organization",
                "Contact and location",
                "Review your organization",
              ][step]
            }
          </h1>
          <p className="mt-2 max-[621px]:text-caption">
            {
              [
                "Your tickets stay on this account. You can add a venue after setup.",
                "Enter your organization’s contact details and home city.",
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
            <div className={fields}>
              <label
                className="block"
                htmlFor={values.logo ? undefined : "logo"}
              >
                Logo <span>(optional)</span>
              </label>
              <div className="row">
                {values.logo ? (
                  <img
                    src={"data:image/jpeg;base64," + values.logo}
                    alt="Organization logo"
                    width={48}
                    height={48}
                  />
                ) : (
                  <ImagePlus aria-hidden size={24} />
                )}
                {!values.logo && (
                  <input
                    id="logo"
                    className="flex-1 border-none px-0 py-1.25 text-xs"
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
                  <Button
                    type="button"
                    disabled={busy}
                    onClick={() => update("logo", "")}
                  >
                    Remove
                  </Button>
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
            <div className="grid gap-4 min-[621px]:grid-cols-2">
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
            <div className="border-t border-line pt-5" key={i}>
              <div className="row">
                {i === 0 && values.logo && (
                  <img
                    src={"data:image/jpeg;base64," + values.logo}
                    alt="Organization logo"
                    width={48}
                    height={48}
                  />
                )}
                <h2 className="text-[17px]">{steps[i]}</h2>
                <span className="flex-1" />
                <Button
                  type="button"
                  disabled={locked}
                  aria-label={"Edit " + steps[i]}
                  onClick={() => go(i)}
                >
                  Edit
                </Button>
              </div>
              <dl className="mt-3.5 grid gap-3">
                {group.map(
                  (key) =>
                    values[key].trim() && (
                      <div
                        key={key}
                        className="grid gap-1 min-[621px]:grid-cols-[36%_1fr] min-[621px]:gap-2.5"
                      >
                        <dt className="text-muted">{labels[key]}</dt>
                        <dd className="wrap-anywhere">
                          {values[key].trim().replace(/\s+/g, " ")}
                        </dd>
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
        <div className="flex items-center border-t border-line pt-5 max-[621px]:pt-3.5">
          {step > 0 && (
            <Button
              type="button"
              disabled={locked}
              onClick={() => go(step - 1)}
            >
              <ArrowLeft size={16} />
              Back
            </Button>
          )}
          <span className="flex-1" />
          {saved &&
            !locked &&
            Object.values(values).some((value) => value && value !== email) && (
              <span className="mr-4 text-xs text-muted max-[621px]:hidden">
                Draft saved in this tab
              </span>
            )}
          <Button
            key={step}
            type="submit"
            primary
            className="text-caption max-[621px]:px-2.5"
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
          </Button>
        </div>
      </form>
    </div>
  );
}
