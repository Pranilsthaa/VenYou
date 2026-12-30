"use client";
import { useEvent } from "./api";
import { QueryStatus } from "@/shared/queries";
import { Checkout } from "./Checkout";
export function EventDetails({ id }: { id: number }) {
  const query = useEvent(id);
  if (!query.data) return <QueryStatus query={query} />;
  const show = query.data;
  return (
    <>
      <h1>{show.title}</h1>
      <Checkout key={id} show={show} />
    </>
  );
}
