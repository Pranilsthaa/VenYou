"use client";
import { EmptyState, Metrics, Button } from "@/shared/ui";
import Link from "next/link";
import { money } from "@/shared/format";
import { QueryStatus, useWorkspaceMutation } from "@/shared/queries";
import { useEvents } from "@/features/events/api";
import { useFinance, saveEntry } from "./api";
export function Finance() {
  const report = useFinance();
  const events = useEvents(true);
  const entry = useWorkspaceMutation("finance", saveEntry);
  if (!report.data) return <QueryStatus query={report} />;
  if (!events.data) return <QueryStatus query={events} />;
  const mine = events.data;
  const data = report.data;
  const { sales, costs, orders, net, byEvent } = data;
  if (!mine.length)
    return (
      <EmptyState
        title="No events to report"
        description="Publish an event to track expenses, sales and discounts."
      >
        <Link className="btn btn-primary" href="/events/new">
          Create event
        </Link>
      </EmptyState>
    );
  return (
    <>
      <Metrics
        items={[
          { label: "Gross sales", value: money(sales) },
          { label: "Expenses", value: money(costs) },
          { label: "Net sales", value: money(net) },
          { label: "Paid orders", value: orders },
        ]}
      />
      <div className="grid items-start gap-6 min-[1031px]:grid-cols-[minmax(0,1.4fr)_minmax(340px,1fr)]">
        <section className="panel p-4.5 desk:p-6">
          <h2>By event</h2>
          {mine.map((e) => {
            return (
              <article
                key={e.id}
                className="mt-5 border-t border-line pt-4.5 text-caption text-muted [&_p]:mt-2"
              >
                <div className="row">
                  <b className="text-sm font-[580] wrap-anywhere text-ink">
                    {e.title}
                  </b>
                  <span className="flex-1" />
                  {money(byEvent[e.id]?.net ?? 0)} net ·{" "}
                  {Math.round((e.sold / e.capacity) * 100)}% sold
                </div>
                <progress
                  className="mt-2.5"
                  aria-label="Tickets sold"
                  max={e.capacity}
                  value={e.sold}
                />
                {data.expenses
                  .filter((x) => x.event === e.id)
                  .map((x) => (
                    <p key={x.id}>
                      {x.description} · {money(x.amount)}
                    </p>
                  ))}
                {data.promotions
                  .filter((x) => x.event === e.id)
                  .map((x) => (
                    <p key={x.code}>
                      {x.code} · {x.discount}% off
                    </p>
                  ))}
              </article>
            );
          })}
        </section>
        <div className="grid gap-5 max-[1031px]:grid-cols-[repeat(auto-fit,minmax(min(320px,100%),1fr))] [&>p]:col-span-full">
          {entry.error && <p role="alert">{entry.error.message}</p>}
          {entry.isSuccess && <p role="status">Saved</p>}
          {(["expense", "promo"] as const).map((action) => (
            <section className="panel p-4.5 desk:p-6" key={action}>
              <h2>
                {action === "expense" ? "Record expense" : "Create promo code"}
              </h2>
              <form
                className="mt-4.5 grid items-end gap-4 min-[651px]:grid-cols-[minmax(0,1.4fr)_minmax(110px,1fr)]"
                onSubmit={(e) => {
                  e.preventDefault();
                  const form = e.currentTarget;
                  const f = new FormData(form);
                  const event = Number(f.get("event"));
                  entry.mutate(
                    action === "expense"
                      ? {
                          event,
                          description: String(f.get("description")),
                          amount: Math.round(100 * Number(f.get("amount"))),
                        }
                      : {
                          event,
                          code: String(f.get("code")),
                          discount: Number(f.get("discount")),
                        },
                    { onSuccess: () => form.reset() },
                  );
                }}
              >
                <label className="col-span-full">
                  Event
                  <select name="event" required>
                    {mine.map((e) => (
                      <option key={e.id} value={e.id}>
                        {e.title}
                      </option>
                    ))}
                  </select>
                </label>
                {action === "expense" ? (
                  <>
                    <label>
                      Description
                      <input name="description" required />
                    </label>
                    <label>
                      Amount (NPR)
                      <input name="amount" type="number" min="1" required />
                    </label>
                  </>
                ) : (
                  <>
                    <label>
                      Code
                      <input
                        autoComplete="off"
                        spellCheck={false}
                        name="code"
                        required
                        pattern="[A-Za-z0-9]{3,30}"
                      />
                    </label>
                    <label>
                      Discount (%)
                      <input
                        type="number"
                        name="discount"
                        min="1"
                        max="100"
                        required
                      />
                    </label>
                  </>
                )}
                <Button
                  primary
                  className="col-span-full"
                  disabled={entry.isPending || !mine.length}
                >
                  {entry.isPending ? "Saving…" : "Save " + action}
                </Button>
              </form>
            </section>
          ))}
        </div>
      </div>
    </>
  );
}
