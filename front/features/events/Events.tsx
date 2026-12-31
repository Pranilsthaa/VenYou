"use client";
import {
  ArrowRight,
  ArrowUpRight,
  CalendarDays,
  ChevronRight,
  MapPin,
  Search,
} from "lucide-react";
import { useEffect, useRef } from "react";
import { date, eventDay, eventTime, money } from "@/shared/format";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { QueryStatus } from "@/shared/queries";
import { useSession } from "@/features/auth/useSession";
import { useVenues } from "@/features/venues/api";
import type { Listing } from "@/shared/models";
import { useEvents } from "./api";
import { Poster } from "./Poster";
import { Button, EmptyState } from "@/shared/ui";

function FirstEvent() {
  const session = useSession();
  const venues = useVenues();
  if (!venues.data) return <QueryStatus query={venues} />;
  const ready = venues.data.length > 0;
  return (
    <EmptyState
      title={`Welcome to ${session.data?.org}`}
      description={
        ready
          ? "Your venue is ready. Choose a date and ticket price to publish your first event."
          : "Start by creating a venue. You’ll use its seating layout when you publish your first event."
      }
    >
      <Link
        className={ready ? "btn" : "btn btn-primary"}
        href={ready ? "/events/new" : "/venues/new"}
      >
        {ready ? "Publish your first event" : "Create your first venue"}{" "}
        <ArrowRight size={16} aria-hidden />
      </Link>
    </EmptyState>
  );
}

const columns =
  "grid items-center grid-cols-[minmax(0,2fr)_minmax(130px,1.1fr)_minmax(95px,.82fr)_minmax(90px,.6fr)_18px] gap-x-[clamp(16px,2.3vw,42px)] px-5.5 max-wide:px-4 max-wide:gap-x-4 max-wide:grid-cols-[minmax(0,2fr)_minmax(120px,1fr)_minmax(95px,.8fr)_minmax(76px,.65fr)_16px]";

function OrganizerList({ events }: { events: Listing[] }) {
  return (
    <div className="panel divide-y divide-line overflow-hidden">
      <div
        className={
          columns +
          " bg-canvas/65 py-3.25 text-xs font-[550] text-muted max-table:hidden"
        }
        aria-hidden
      >
        <span>Event</span>
        <span>Date &amp; time</span>
        <span>Tickets sold</span>
        <span>Price</span>
      </div>
      {events.map((event) => (
        <Link
          className={
            columns +
            " group py-4 text-caption font-[450] text-ink hover:bg-soft/35 focus-visible:-outline-offset-2 [content-visibility:auto] [contain-intrinsic-size:auto_88px] max-table:grid-cols-[minmax(0,1fr)_115px_16px] max-table:gap-y-1.25 max-phone:grid-cols-[minmax(0,1fr)_auto] max-phone:gap-x-2 max-phone:gap-y-2.5"
          }
          key={event.id}
          href={`/discover/${event.id}`}
        >
          <div className="flex min-w-0 items-center gap-3.75 max-wide:gap-2.5 max-phone:col-span-full max-phone:row-start-1 max-phone:pr-5">
            <Poster show={event} compact />
            <div>
              <h3 className="text-[15px] font-[610] tracking-[-.015em] group-hover:text-accent">
                {event.title}
              </h3>
              <p className="mt-1">
                {event.name}, {event.city}
              </p>
            </div>
          </div>
          <time
            className="text-muted leading-[1.65] max-table:col-start-1 max-table:row-start-2 max-table:text-xs max-table:ml-16.5 max-phone:ml-0 max-phone:col-span-full"
            dateTime={event.starts}
          >
            <span className="table:block table:text-ink max-table:after:content-['_·']">
              {eventDay(event.starts)}
            </span>{" "}
            {eventTime(event.starts)}
          </time>
          <div className="max-phone:max-w-41">
            <div className="mb-1.75 flex justify-between gap-1 max-phone:text-xs">
              <span>
                {event.sold}{" "}
                <span className="text-muted"> / {event.capacity}</span>
              </span>
              <span className="text-muted">
                {Math.round((event.sold / event.capacity) * 100)}%
              </span>
            </div>
            <progress
              aria-label="Tickets sold"
              value={event.sold}
              max={event.capacity}
            />
          </div>
          <span className="font-[540] wrap-anywhere max-table:col-start-2 max-table:row-start-2 max-phone:row-start-3">
            {money(event.price)}
          </span>
          <ChevronRight
            className="text-muted group-hover:text-accent max-table:col-start-3 max-table:row-[1/3] max-phone:col-start-2 max-phone:row-[1/2] max-phone:justify-self-end"
            aria-hidden
            size={17}
          />
        </Link>
      ))}
    </div>
  );
}

function Gallery({ events }: { events: Listing[] }) {
  return (
    <div className="grid grid-cols-[repeat(auto-fill,minmax(min(286px,100%),1fr))] gap-6 max-phone:gap-4.5">
      {events.map((event) => (
        <Link
          key={event.id}
          className="panel flex flex-col overflow-hidden text-ink hover:border-accent hover:text-accent"
          href={`/discover/${event.id}`}
        >
          <Poster show={event} />
          <div className="flex flex-1 flex-col p-4.75">
            <time className="text-caption text-accent" dateTime={event.starts}>
              {date(event.starts)}
            </time>
            <h3 className="mt-2 mb-1.5 text-lg leading-tight">{event.title}</h3>
            <p className="flex items-center gap-1.5 pb-4.5 text-caption font-normal">
              <MapPin aria-hidden size={15} />
              {event.name}, {event.city}
            </p>
            <div className="mt-auto flex items-center justify-between border-t border-line pt-3.5">
              {event.sold === event.capacity ? "Sold out" : money(event.price)}
              <ArrowUpRight aria-hidden size={18} />
            </div>
          </div>
        </Link>
      ))}
    </div>
  );
}

export function Events({ discover = false }: { discover?: boolean }) {
  const session = useSession().data;
  const listings = useEvents(!discover);
  const params = useSearchParams();
  const query = params.get("q") ?? "";
  const when = params.get("when");
  const filter = when === "past" || when === "upcoming" ? when : "";
  const input = useRef<HTMLInputElement>(null);
  useEffect(() => {
    function keyboard(e: KeyboardEvent) {
      if (
        (e.ctrlKey || e.metaKey) &&
        e.key.toLowerCase() === "k" &&
        input.current
      ) {
        e.preventDefault();
        input.current.focus();
      }
    }
    window.addEventListener("keydown", keyboard);
    return () => window.removeEventListener("keydown", keyboard);
  }, []);
  useEffect(() => {
    if (input.current && input.current !== document.activeElement)
      input.current.value = query;
  }, [query]);
  if (!listings.data) return <QueryStatus query={listings} />;
  if (!discover && !listings.data.length) return <FirstEvent />;

  function update(key: "q" | "when", value: string) {
    const url = new URL(window.location.href);
    if (value) url.searchParams.set(key, value);
    else url.searchParams.delete(key);
    window.history.replaceState(null, "", url);
  }
  const term = query.trim().toLowerCase();
  const now = Date.now();
  const list = listings.data.filter((event) => {
    const upcoming = Date.parse(event.starts) > now;
    if (filter === "past" && upcoming) return false;
    if (filter === "upcoming" && !upcoming) return false;
    return [event.title, event.name, event.city]
      .join(" ")
      .toLowerCase()
      .includes(term);
  });
  if (filter === "past") list.reverse();
  return (
    <>
      {discover && session && !session.demo && !session.membership && (
        <div className="row mb-6.5 justify-between border-b border-line pb-4.5 text-muted">
          Hosting an event?
          <Link
            className="inline-flex items-center gap-1.5 hover:underline"
            href="/onboarding/organizer"
          >
            Become an organizer <ArrowRight size={15} aria-hidden />
          </Link>
        </div>
      )}
      <div className="row mt-7.5 mb-4 gap-2.5 max-phone:mt-5.5 max-phone:gap-2">
        <h2 className="mr-auto text-lg leading-tight max-table:mb-1 max-table:w-full">
          {discover ? "Events in Nepal" : "Published events"}
        </h2>
        <label className="flex basis-59.5 items-center gap-2 rounded-lg border border-control bg-surface px-2.75 text-muted focus-within:outline-2 focus-within:outline-offset-1 focus-within:outline-accent max-table:flex-1">
          <Search aria-hidden size={16} />
          <input
            ref={input}
            className="h-9.5 w-full flex-1 border-0 p-0 outline-none placeholder:text-sm phone:text-sm"
            type="search"
            name="q"
            autoComplete="off"
            placeholder="Search events…"
            aria-label="Search events"
            defaultValue={query}
            onChange={(e) => update("q", e.target.value)}
          />
          <kbd
            className="rounded border border-line px-1 font-sans text-[11px] leading-4.5 font-medium whitespace-nowrap max-phone:hidden"
            aria-hidden
          >
            ⌘ K
          </kbd>
        </label>
        <select
          className="h-10 cursor-pointer px-2.5 py-0 text-sm max-phone:max-w-29 max-phone:px-1.5"
          aria-label="Event dates"
          name="when"
          value={filter}
          onChange={(e) => update("when", e.target.value)}
        >
          <option value="">All dates</option>
          <option value="upcoming">Upcoming</option>
          <option value="past">Past events</option>
        </select>
      </div>
      {list.length ? (
        discover ? (
          <Gallery events={list} />
        ) : (
          <OrganizerList events={list} />
        )
      ) : (
        <EmptyState
          icon={CalendarDays}
          title={
            listings.data.length
              ? "No matching events"
              : "No events published yet"
          }
          description={
            listings.data.length
              ? "Try a different event, venue or city."
              : undefined
          }
        >
          {listings.data.length > 0 && (
            <Button
              onClick={() => {
                if (input.current) input.current.value = "";
                update("q", "");
                update("when", "");
                input.current?.focus();
              }}
            >
              Clear filters
            </Button>
          )}
        </EmptyState>
      )}
    </>
  );
}
