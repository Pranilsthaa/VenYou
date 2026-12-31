"use client";
import { Button, EmptyState } from "@/shared/ui";
import { cover } from "@/shared/media";
import { useState } from "react";
import { CalendarDays } from "lucide-react";
import { useRouter } from "next/navigation";
import { QueryStatus, useWorkspaceMutation } from "@/shared/queries";
import Link from "next/link";
import { useVenues } from "@/features/venues/api";
import { publishEvent } from "./api";

async function publish(form: FormData) {
  const starts = new Date(String(form.get("starts")) + "+05:45");
  if (!Number.isFinite(starts.getTime()))
    throw new Error("Enter a valid start time.");
  const file = form.get("cover");
  return publishEvent({
    title: String(form.get("title")),
    cover: file instanceof File ? await cover(file) : undefined,
    general: form.has("general"),
    venue: Number(form.get("venue")),
    starts: starts.toISOString(),
    price: Math.round(100 * Number(form.get("price"))),
  });
}

export function PublishEvent() {
  const [general, setGeneral] = useState(false);
  const query = useVenues();
  const publication = useWorkspaceMutation("events", publish);
  const router = useRouter();
  if (!query.data) return <QueryStatus query={query} />;
  const venues = query.data;
  if (!venues.length)
    return (
      <EmptyState
        icon={CalendarDays}
        title="Create a venue first"
        description="Start with a venue to set capacity and seating."
      >
        <Link className="btn btn-primary" href="/venues/new">
          Create a venue
        </Link>
      </EmptyState>
    );
  return (
    <section className="panel max-w-185 p-[clamp(18px,2.7vw,36px)]">
      <form
        className="grid grid-cols-1 items-start gap-5.5 min-[601px]:grid-cols-2"
        onSubmit={(e) => {
          e.preventDefault();
          publication.mutate(new FormData(e.currentTarget), {
            onSuccess: () => router.replace("/events"),
          });
        }}
      >
        <div className="col-span-full">
          <h2>Event details</h2>
          <p className="mt-1.5 text-caption">
            Guests will see these details in Discover and on their tickets.
          </p>
        </div>
        <label className="col-span-full">
          Event title
          <input
            name="title"
            placeholder="Event name…"
            required
            minLength={2}
            maxLength={90}
            autoComplete="off"
          />
        </label>
        <label>
          Venue
          <select name="venue" required>
            {venues.map((v) => (
              <option key={v.id} value={v.id}>
                {v.name}
              </option>
            ))}
          </select>
        </label>
        <label>
          Starts in Nepal
          <input type="datetime-local" name="starts" required />
        </label>
        <label className="col-span-full">
          Cover image
          <input
            type="file"
            name="cover"
            accept="image/*"
            aria-describedby="cover-hint"
          />
        </label>
        <p className="col-span-full -mt-3.75 text-caption" id="cover-hint">
          Optional. Use a landscape image up to 8 MB or keep the default
          artwork.
        </p>
        <div className="col-span-full border-t border-line pt-5.5">
          <h2>Ticketing</h2>
          <p className="mt-1.5 text-caption">
            Publishing saves a copy of the current seating layout.
          </p>
        </div>
        <label>
          Price (NPR)
          <input
            type="number"
            min="1"
            name="price"
            inputMode="numeric"
            placeholder="e.g. 500"
            required
          />
        </label>
        <div className="self-center">
          <label className="flex min-h-6 cursor-pointer items-center">
            <input
              name="general"
              type="checkbox"
              checked={general}
              onChange={(event) => setGeneral(event.target.checked)}
            />
            General admission
          </label>
          <p className="mt-1.5 text-caption">
            {general
              ? "Guests choose how many tickets to buy."
              : "Guests choose their own seats."}
          </p>
        </div>
        {publication.error && (
          <p className="col-span-full" role="alert">
            {publication.error.message}
          </p>
        )}
        <div className="col-span-full flex items-center justify-end gap-6 border-t border-line pt-5.5 max-[601px]:justify-between">
          <Link
            className="text-muted hover:text-accent hover:underline"
            href="/events"
          >
            Cancel
          </Link>
          <Button primary disabled={publication.isPending}>
            {publication.isPending ? "Publishing…" : "Publish event"}
          </Button>
        </div>
      </form>
    </section>
  );
}
