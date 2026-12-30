"use client";
import { cover } from "@/shared/media";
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
  const query = useVenues();
  const publication = useWorkspaceMutation("events", publish);
  const router = useRouter();
  if (!query.data) return <QueryStatus query={query} />;
  const venues = query.data;
  if (!venues.length)
    return (
      <p>
        <Link href="/venues/new">Create a venue</Link> before publishing an
        event.
      </p>
    );
  return (
    <section>
      <p>
        Publishing snapshots the current venue layout. Future edits apply to new
        events only.
      </p>
      {publication.error && <p role="alert">{publication.error.message}</p>}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          publication.mutate(new FormData(e.currentTarget), {
            onSuccess: () => router.replace("/events"),
          });
        }}
      >
        <label>
          Event title
          <input name="title" required />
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
        <label>
          Cover image
          <input type="file" name="cover" accept="image/*" />
        </label>
        <label>
          General admission
          <input name="general" type="checkbox" />
        </label>
        <label>
          Price (NPR)
          <input type="number" min="1" name="price" required />
        </label>
        <button className="primary" disabled={publication.isPending}>
          Publish event
        </button>
      </form>
    </section>
  );
}
