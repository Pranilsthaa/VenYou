"use client";
import Link from "next/link";
import { useWorkspace } from "@/shared/Workspace";
export function Venues() {
  const { venues } = useWorkspace();
  if (!venues.length)
    return <p>Create your first venue to start planning events.</p>;
  return venues.map((v) => (
    <section key={v.id} className="row">
      <b>{v.name}</b>
      {v.city} · {v.layout.length} seats · v{v.version}
      <i />
      <Link href={`/venues/${v.id}/edit`}>Edit layout</Link>
    </section>
  ));
}
