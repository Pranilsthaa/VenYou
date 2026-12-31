import { Button } from "@/shared/ui";
import { useWorkspaceMutation } from "@/shared/queries";
import { date, money } from "@/shared/format";
import { useSeatMap } from "@/shared/useSeatMap";
import type { Show } from "@/shared/models";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { pay, release, reserveSeats } from "./api";

export function Checkout({ show }: { show: Show }) {
  const { containerRef, scale, toggleZoom, enlarged } = useSeatMap();
  const hold = useWorkspaceMutation("inventory", reserveSeats);
  const payment = useWorkspaceMutation("sales", pay);
  const cancel = useWorkspaceMutation("inventory", release);
  const pending = hold.isPending || payment.isPending || cancel.isPending;
  const error = hold.error || payment.error || cancel.error;
  const router = useRouter();
  const id = show.id;
  const order = show.hold;
  const [asList, setAsList] = useState(false);
  const [selected, pick] = useState<string[]>([]);
  const busy = new Set(show.busy);
  const available = Math.max(0, show.layout.length - busy.size);
  // Keep the buyer's own seats visible while the hold is active.
  const seats = order
    ? show.general
      ? order.labels.map((_, i) => "GA " + (i + 1))
      : order.labels
    : show.general
      ? selected.slice(0, available)
      : selected.filter((label) => !busy.has(label));
  const [now, time] = useState(Date.now);
  const [promo, coupon] = useState("");
  useEffect(() => {
    if (order) {
      time(Date.now());
      const t = setInterval(() => time(Date.now()), 1000);
      return () => clearInterval(t);
    }
  }, [order?.id]);
  const remaining = order
    ? Math.max(0, Math.ceil((Date.parse(order.expires) - now) / 1000))
    : 0;
  return (
    <section className="panel p-4.5 desk:p-6 [&>p]:mt-2 [&>p]:mb-4">
      <h2>
        {show.name}, {show.city}
      </h2>
      <p>
        {date(show.starts)} · {money(show.price)} per seat
      </p>
      {error && <p role="alert">{error.message}</p>}
      {!order ? (
        <>
          {show.general ? (
            <label>
              General admission · {available} remaining
              <select
                name="quantity"
                disabled={pending}
                value={seats.length}
                onChange={(e) =>
                  pick(
                    Array.from(
                      { length: Number(e.target.value) },
                      (_, i) => "GA " + (i + 1),
                    ),
                  )
                }
              >
                {Array.from({ length: Math.min(10, available) + 1 }, (_, n) => (
                  <option key={n} value={n}>
                    {n} tickets
                  </option>
                ))}
              </select>
            </label>
          ) : (
            <>
              <div className="row gap-3.5 text-xs text-muted [&>span]:flex [&>span]:items-center [&>span]:gap-1.5 [&>span]:before:size-3.25 [&>span]:before:rounded [&>span]:before:border [&>span]:before:border-control">
                <span>Available</span>
                <span className="before:bg-action">Selected</span>
                <span className="before:bg-line">Unavailable</span>
                <div className="row ml-auto gap-2 [&_button]:min-h-9 [&_button]:px-3 [&_button]:py-1.75 [&_button]:text-caption">
                  {!asList && (
                    <Button type="button" onClick={toggleZoom}>
                      {enlarged ? "Fit layout" : "Zoom in"}
                    </Button>
                  )}
                  <Button type="button" onClick={() => setAsList(!asList)}>
                    {asList ? "Show layout" : "Seat list"}
                  </Button>
                </div>
              </div>
              <div
                ref={containerRef}
                className="seat-canvas"
                role="region"
                aria-label="Seat map"
                tabIndex={0}
              >
                <div
                  className={asList ? "seat-list" : "map"}
                  style={asList ? undefined : { zoom: scale }}
                >
                  {!asList && (
                    <span className="inline-block min-w-[42%] border-t-3 border-control p-1.25 text-[11px] font-semibold tracking-[.24em] uppercase">
                      Stage
                    </span>
                  )}
                  {show.layout.map((s) => (
                    <Button
                      key={s.label}
                      aria-pressed={seats.includes(s.label)}
                      disabled={
                        pending ||
                        busy.has(s.label) ||
                        (seats.length >= 10 && !seats.includes(s.label))
                      }
                      primary={seats.includes(s.label)}
                      style={{ left: s.x + 4, top: s.y + 4 }}
                      onClick={() =>
                        pick(
                          seats.includes(s.label)
                            ? seats.filter((a) => a !== s.label)
                            : [...seats, s.label],
                        )
                      }
                    >
                      {s.label}
                    </Button>
                  ))}
                </div>
              </div>
            </>
          )}
          <div className="mt-5.5 flex flex-wrap items-end gap-4 max-[651px]:[&>*]:w-full">
            <label>
              Promo code
              <input
                name="promo"
                spellCheck={false}
                autoComplete="off"
                value={promo}
                onChange={(e) => coupon(e.target.value)}
              />
            </label>
            <div
              className="ml-auto grid max-w-full gap-1 text-right max-[651px]:text-left"
              aria-live="polite"
            >
              <span className="text-caption text-muted">
                {seats.join(", ") ||
                  (!available
                    ? "No seats available"
                    : "Choose up to 10 tickets")}
              </span>
              <strong className="text-lg">
                {money(seats.length * show.price)}
              </strong>
            </div>
            <Button
              primary
              disabled={pending || !seats.length || seats.length > 10}
              onClick={() => {
                payment.reset();
                cancel.reset();
                hold.mutate(
                  show.general
                    ? { id, promo, quantity: seats.length }
                    : { id, promo, labels: seats },
                  { onSuccess: () => pick([]) },
                );
              }}
            >
              {hold.isPending ? "Reserving…" : "Reserve seats"}
            </Button>
          </div>
        </>
      ) : (
        <>
          <h2>
            {seats.join(", ")} · {money(order.total)}
          </h2>
          <p>
            {remaining
              ? "Held for " +
                Math.floor(remaining / 60) +
                ":" +
                String(remaining % 60).padStart(2, "0")
              : "Hold expired"}
          </p>
          <form
            className="flex flex-wrap items-end gap-4 max-[651px]:[&>*]:w-full"
            onSubmit={(e) => {
              e.preventDefault();
              if (!remaining || pending) return;
              hold.reset();
              cancel.reset();
              payment.mutate(
                {
                  id: order.id,
                  email: String(
                    new FormData(e.currentTarget).get("email"),
                  ).trim(),
                },
                { onSuccess: () => router.replace("/tickets") },
              );
            }}
          >
            <label>
              Email
              <input
                name="email"
                type="email"
                autoComplete="email"
                spellCheck={false}
                required
              />
            </label>
            <Button disabled={!remaining || pending} primary>
              {payment.isPending ? "Processing…" : "Simulate payment"}
            </Button>
            <Button
              type="button"
              disabled={pending}
              onClick={() => {
                hold.reset();
                payment.reset();
                cancel.mutate(order.id, { onSuccess: () => pick([]) });
              }}
            >
              Release seats
            </Button>
          </form>
        </>
      )}
    </section>
  );
}
