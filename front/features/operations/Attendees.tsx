"use client";
import { EmptyState } from "@/shared/ui";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { Users } from "lucide-react";
import { QueryStatus } from "@/shared/queries";
import { useAttendees } from "./api";
export function Attendees() {
  const query = useAttendees();
  const event = useSearchParams().get("event") || "";
  if (!query.data) return <QueryStatus query={query} />;
  const bookings = query.data;
  if (!bookings.length)
    return (
      <EmptyState
        icon={Users}
        title="No paid bookings yet"
        description="Each ticket appears here with the buyer’s email, seat and check-in status."
      >
        <Link className="btn" href="/events">
          View events
        </Link>
      </EmptyState>
    );
  const titles = [...new Set(bookings.map((b) => b.title))].sort();
  const list = event ? bookings.filter((b) => b.title === event) : bookings;
  return (
    <>
      <div className="row mb-4 justify-between">
        <h2>
          {list.length} paid {list.length === 1 ? "seat" : "seats"}
        </h2>
        <select
          className="max-w-[min(100%,350px)]"
          name="event"
          aria-label="Filter by event"
          value={event}
          onChange={(e) => {
            const url = new URL(window.location.href);
            if (e.target.value) url.searchParams.set("event", e.target.value);
            else url.searchParams.delete("event");
            window.history.replaceState(null, "", url);
          }}
        >
          <option value="">All events</option>
          {event && !titles.includes(event) && <option>{event}</option>}
          {titles.map((title) => (
            <option key={title}>{title}</option>
          ))}
        </select>
      </div>
      <ul className="panel divide-y divide-line overflow-hidden">
        {list.map((b) => (
          <li
            key={b.id + b.label}
            className="grid grid-cols-[1fr_auto] items-center gap-2 p-4 wrap-anywhere [content-visibility:auto] [contain-intrinsic-size:auto_82px] min-[851px]:grid-cols-[minmax(0,1fr)_24%_110px] min-[851px]:gap-3 min-[851px]:px-6 min-[851px]:py-4.5"
          >
            <div className="max-[851px]:col-span-full">
              <b className="font-semibold">{b.email}</b>
              <p className="mt-0.75 text-caption">{b.title}</p>
            </div>
            <span>Seat {b.label}</span>
            <span className={b.scanned ? "text-success" : ""}>
              {b.scanned ? "Checked in" : "Expected"}
            </span>
          </li>
        ))}
        {!list.length && <li className="p-5">No paid seats for this event.</li>}
      </ul>
    </>
  );
}
