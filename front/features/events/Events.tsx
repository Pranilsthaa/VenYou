"use client";
import { ArrowRight, MapPin, Search } from "lucide-react";
import { useEffect, useRef } from "react";
import { date, money } from "@/shared/format";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { QueryStatus } from "@/shared/queries";
import { useEvents } from "./api";
import { Poster } from "./Poster";
export function Events({ discover = false }: { discover?: boolean }) {
  const listings = useEvents(!discover);
  const query = useSearchParams().get("q") ?? "";
  const input = useRef<HTMLInputElement>(null);
  useEffect(() => {
    function keyboard(e: KeyboardEvent) {
      if ((e.ctrlKey || e.metaKey) && e.key === "k") {
        e.preventDefault();
        input.current?.focus();
      }
    }
    window.addEventListener("keydown", keyboard);
    return () => window.removeEventListener("keydown", keyboard);
  }, []);
  if (!listings.data) return <QueryStatus query={listings} />;
  const term = query.trim().toLowerCase();
  const matches = (s: string) => s.toLowerCase().includes(term);
  const list = listings.data.filter((e) =>
    matches([e.title, e.name, e.city].join(" ")),
  );
  return (
    <>
      <div className="row">
        <h2>{discover ? "Explore Nepal" : "Published events"}</h2>
        <i />
        <label className="search">
          <Search size={16} />
          <input
            ref={input}
            type="search"
            placeholder="Search events    ⌘ K"
            aria-label="Search events"
            defaultValue={query}
            onChange={(event) => {
              const url = new URL(window.location.href);
              const value = event.target.value;
              if (value) url.searchParams.set("q", value);
              else url.searchParams.delete("q");
              window.history.replaceState(null, "", url);
            }}
          />
        </label>
      </div>
      <div className="grid">
        {list.map((e) => (
          <Link key={e.id} className="card" href={`/discover/${e.id}`}>
            <Poster show={e} />
            <article>
              <h3>{e.title}</h3>
              <p>{date(e.starts)}</p>
              <p>
                <MapPin size={14} /> {e.name}, {e.city}
              </p>
              {!discover && <progress value={e.sold} max={e.capacity} />}
              <div className="row">
                {discover
                  ? money(e.price)
                  : e.sold + " / " + e.capacity + " sold"}
                <i />
                <ArrowRight size={16} />
              </div>
            </article>
          </Link>
        ))}
      </div>
      {!list.length && <p>No matching events</p>}
    </>
  );
}
