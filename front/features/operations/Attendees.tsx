"use client";
import { QueryStatus } from "@/shared/queries";
import { useAttendees } from "./api";
export function Attendees() {
  const query = useAttendees();
  if (!query.data) return <QueryStatus query={query} />;
  const bookings = query.data;
  return (
    <section>
      <h2>{bookings.length} paid seats</h2>
      {bookings.map((b) => (
        <p key={b.id + b.label}>
          {b.email} · {b.title} · {b.label} ·{" "}
          {b.scanned ? "Checked in" : "Expected"}
        </p>
      ))}
    </section>
  );
}
