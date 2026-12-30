"use client";
import Link from "next/link";
import { QueryStatus } from "@/shared/queries";
import { useVenues } from "./api";
export function Venues() {
  const query = useVenues();
  if (!query.data) return <QueryStatus query={query} />;
  const venues = query.data;
  if (!venues.length)
    return <p>Create your first venue to start planning events.</p>;
  return venues.map((v) => (
    <section key={v.id} className="row">
      <b>{v.name}</b>
      {v.city} · {v.capacity} seats · v{v.version}
      <i />
      <Link href={`/venues/${v.id}/edit`}>Edit layout</Link>
    </section>
  ));
}
