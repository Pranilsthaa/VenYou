type EventSales = { event: number; orders: number; sales: number };
export type ExpenseEntry = { event: number; amount: number };

function emptyTotals() {
  return { sales: 0, costs: 0, orders: 0, net: 0 };
}

export function summarizeFinance(
  sales: EventSales[],
  expenses: ExpenseEntry[],
) {
  const events = new Map<number, ReturnType<typeof emptyTotals>>();
  function forEvent(id: number) {
    const totals = events.get(id) ?? emptyTotals();
    events.set(id, totals);
    return totals;
  }

  for (const entry of sales) {
    const totals = forEvent(entry.event);
    totals.orders = entry.orders;
    totals.sales = entry.sales;
  }
  for (const expense of expenses)
    forEvent(expense.event).costs += expense.amount;
  const summary = emptyTotals();
  for (const totals of events.values()) {
    totals.net = totals.sales - totals.costs;
    summary.sales += totals.sales;
    summary.orders += totals.orders;
    summary.costs += totals.costs;
    summary.net += totals.net;
  }
  return { ...summary, byEvent: Object.fromEntries(events) };
}
