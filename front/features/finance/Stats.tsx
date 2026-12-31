"use client";
import { Metrics } from "@/shared/ui";
import { Banknote, CalendarDays, ScanLine, Ticket } from "lucide-react";
import { money } from "@/shared/format";
import { QueryStatus } from "@/shared/queries";
import { useEvents } from "@/features/events/api";
import { useOverview } from "./api";
export function Stats() {
  const events = useEvents(true);
  const overview = useOverview();
  if (!events.data || !events.data.length) return null;
  if (!overview.data) return <QueryStatus query={overview} />;
  const { sales, sold, scanned } = overview.data;
  return (
    <Metrics
      items={[
        { label: "Gross sales", value: money(sales), icon: Banknote },
        { label: "Tickets sold", value: sold, icon: Ticket },
        { label: "Checked in", value: scanned, icon: ScanLine },
        {
          label: "Published events",
          value: events.data.length,
          icon: CalendarDays,
        },
      ]}
    />
  );
}
