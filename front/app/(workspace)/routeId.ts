import { notFound } from "next/navigation";

export function routeId(value: string) {
  const id = Number(value);
  if (!/^[1-9]\d*$/.test(value) || !Number.isSafeInteger(id)) notFound();
  return id;
}
