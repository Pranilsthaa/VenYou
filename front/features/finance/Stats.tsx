"use client";
import { money } from "@/shared/format";
import { QueryStatus } from "@/shared/queries";
import { useEvents } from "@/features/events/api";
import { useOverview } from "./api";
export function Stats() {
  const overview = useOverview();
  const events = useEvents(true);
  if (!overview.data) return <QueryStatus query={overview} />;
  if (!events.data) return <QueryStatus query={events} />;
  const { sales, sold, scanned } = overview.data;
  return (
    <section className="stats">
      {[
        ["Gross sales", money(sales)],
        ["Tickets sold", sold],
        ["Checked in", scanned],
        ["Events published", events.data.length],
      ].map(([k, v]) => (
        <div key={k}>
          <p>{k}</p>
          <strong>{v}</strong>
        </div>
      ))}
    </section>
  );
}
