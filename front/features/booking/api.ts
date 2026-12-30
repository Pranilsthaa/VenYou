import { useResource } from "@/shared/queries";
import { apiInstance } from "@/shared/api/apiInstance";
import type { Show, Order } from "@/shared/models";

type Reservation = { id: number; promo?: string } & (
  { labels: string[]; quantity?: never } | { quantity: number; labels?: never }
);

export async function reserveSeats(input: Reservation) {
  return (await apiInstance.post<Order>("/hold", input)).data;
}

export async function pay(input: { id: string; email: string }) {
  return (
    await apiInstance.post<{ label: string; code: string }[]>("/pay", input)
  ).data;
}

export async function release(id: string) {
  await apiInstance.post("/release", { id });
}

export function useEvent(id: number) {
  return useResource<Show>("event", `/events/${id}`);
}
