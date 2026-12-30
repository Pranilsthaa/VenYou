"use client";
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
  return (
    <>
      <section>
        <h2>{money(net)} net</h2>
        <p>
          {money(sales)} sales · {money(costs)} expenses · {orders} orders
        </p>
        {mine.map((e) => {
          return (
            <article key={e.id}>
              <div className="row">
                <b>{e.title}</b>
                <i />
                {money(byEvent[e.id]?.net ?? 0)} net ·{" "}
                {Math.round((e.sold / e.capacity) * 100)}% sold
              </div>
              <progress max={e.capacity} value={e.sold} />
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
      {entry.error && <p role="alert">{entry.error.message}</p>}
      {entry.isSuccess && <p role="status">Saved</p>}
      {(["expense", "promo"] as const).map((action) => (
        <section key={action}>
          <h2>
            {action === "expense" ? "Record expense" : "Create promo code"}
          </h2>
          <form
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
            <label>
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
                  <input name="code" required pattern="[A-Za-z0-9]{3,30}" />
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
            <button
              className="primary"
              disabled={entry.isPending || !mine.length}
            >
              Save {action}
            </button>
          </form>
        </section>
      ))}
    </>
  );
}
