"use client";
import { money } from "@/shared/format";
import { useWorkspace } from "@/shared/Workspace";
export function Stats() {
  const { bookings, events, finance } = useWorkspace();
  const mine = events.filter((event) => event.mine);
  return (
    <section className="stats">
      {[
        ["Gross sales", money(finance.sales)],
        ["Tickets sold", bookings.length],
        ["Checked in", bookings.filter((b) => b.scanned).length],
        ["Events published", mine.length],
      ].map(([k, v]) => (
        <div key={k}>
          <p>{k}</p>
          <strong>{v}</strong>
        </div>
      ))}
    </section>
  );
}
