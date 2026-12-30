import { z } from "zod";

const line = z
  .string()
  .trim()
  .overwrite((value) => value.replace(/\s+/g, " "))
  .min(2)
  .max(100);
const optional = (schema: z.ZodString) =>
  schema.nullish().transform((value) => value || null);
export const details = z.strictObject({
  name: line,
  type: z.enum([
    "Event organizer",
    "Venue operator",
    "College or university",
    "Club or community",
    "Company",
    "Independent organizer",
    "Other",
  ]),
  description: optional(z.string().trim().max(500)),
  logo: z
    .base64()
    .max(85000)
    .refine(
      (value) =>
        value.startsWith("/9j/") &&
        Buffer.from(value, "base64").readUInt16BE(
          Buffer.from(value, "base64").length - 2,
        ) === 0xffd9,
    )
    .nullish(),
  contactEmail: z.string().trim().toLowerCase().max(254).pipe(z.email()),
  phone: z
    .string()
    .trim()
    .max(25)
    .regex(/^\+?[\d ()-]+$/)
    .overwrite((value) => value.replace(/[ ()-]/g, ""))
    .regex(/^\+?[1-9]\d{7,14}$/),
  city: line,
  address: optional(z.string().trim().max(200)),
  website: z
    .string()
    .trim()
    .max(2048)
    .pipe(z.union([z.literal(""), z.httpUrl()]))
    .nullish()
    .transform((value) => value || null),
});
export const changes = details
  .partial()
  .refine((v) => Object.keys(v).length > 0);
export type Details = z.output<typeof details>;
export type Changes = z.output<typeof changes>;
