"use client";
import { EmptyState } from "@/shared/ui";
import Link from "next/link";
import { Armchair, ChevronRight } from "lucide-react";
import { QueryStatus } from "@/shared/queries";
import { useVenues } from "./api";
export function Venues() {
  const query = useVenues();
  if (!query.data) return <QueryStatus query={query} />;
  const venues = query.data;
  if (!venues.length)
    return (
      <EmptyState
        icon={Armchair}
        title="No venues yet"
        description="Use New venue to create a seating layout you can reuse for future events."
      />
    );
  return (
    <ul className="panel divide-y divide-line overflow-hidden">
      {venues.map((v) => (
        <li key={v.id}>
          <Link
            href={`/venues/${v.id}/edit`}
            className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-3 gap-y-1.5 p-4 font-[460] text-ink hover:bg-soft/35 focus-visible:-outline-offset-2 min-[851px]:grid-cols-[28px_minmax(0,1fr)_16%_16%_auto] min-[851px]:gap-3 min-[851px]:px-6 min-[851px]:py-4.5"
          >
            <Armchair
              className="text-muted max-[851px]:hidden"
              aria-hidden
              size={21}
            />
            <div>
              <h2 className="text-base leading-tight tracking-[-.015em]">
                {v.name}
              </h2>
              <p className="mt-0.75 text-caption">{v.city}</p>
            </div>
            <span>{v.capacity} seats</span>
            <small className="text-muted">Version {v.version}</small>
            <span className="inline-flex items-center gap-2 text-caption font-[550] text-accent">
              Edit layout <ChevronRight aria-hidden size={16} />
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
