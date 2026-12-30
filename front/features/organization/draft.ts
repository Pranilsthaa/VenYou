export const types = [
  "Event organizer",
  "Venue operator",
  "College or university",
  "Club or community",
  "Company",
  "Independent organizer",
  "Other",
];
const empty = {
  name: "",
  type: "",
  description: "",
  logo: "",
  contactEmail: "",
  phone: "",
  city: "",
  address: "",
  website: "",
};
export type Details = typeof empty;
export type Field = keyof Details;
const key = (id: string) => "venueos:organization:v1:" + id;
export function loadDraft(id: string, email: string | null) {
  const values = { ...empty, contactEmail: email ?? "" };
  try {
    const saved = JSON.parse(sessionStorage.getItem(key(id)) ?? "null");
    if (
      saved &&
      [0, 1, 2].includes(saved.step) &&
      Object.keys(empty).every((k) => typeof saved.values?.[k] === "string")
    ) {
      for (const field of Object.keys(empty) as Field[])
        values[field] = saved.values[field];
      return { values, step: Number(saved.step) };
    }
  } catch {
    /* Storage may be unavailable or contain an obsolete draft. */
  }
  return { values, step: 0 };
}
export function saveDraft(id: string, values: Details, step: number) {
  try {
    sessionStorage.setItem(key(id), JSON.stringify({ values, step }));
    return true;
  } catch {
    return false;
  }
}
export function clearDraft(id: string) {
  try {
    sessionStorage.removeItem(key(id));
  } catch {
    /* Storage disabled. */
  }
}
export function validate(data: Details) {
  const errors: Partial<Record<Field, string>> = {};
  for (const k of ["name", "city"] as const) {
    const text = data[k].trim().replace(/\s+/g, " ");
    if (text.length < 2 || text.length > 100)
      errors[k] = "Enter 2 to 100 characters.";
  }
  if (!types.includes(data.type)) errors.type = "Choose an organization type.";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.contactEmail.trim()))
    errors.contactEmail = "Enter a valid contact email.";
  if (!/^\+?[1-9]\d{7,14}$/.test(data.phone.trim().replace(/[ ()-]/g, "")))
    errors.phone = "Use 8–15 digits, for example +977 9812345678.";
  if (data.website.trim()) {
    try {
      const url = new URL(data.website.trim());
      if (
        !["https:", "http:"].includes(url.protocol) ||
        !url.hostname.includes(".")
      )
        throw Error();
    } catch {
      errors.website =
        "Enter a full website URL starting with https:// or http://.";
    }
  }
  return errors;
}
