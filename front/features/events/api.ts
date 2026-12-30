import { useResource } from "@/shared/queries";
import type { Listing } from "@/shared/models";
import { apiInstance } from "@/shared/api/apiInstance";

type Publication = {
  title: string;
  cover?: string;
  general: boolean;
  venue: number;
  starts: string;
  price: number;
};

export async function publishEvent(input: Publication) {
  return (await apiInstance.post<{ id: number }>("/publish", input)).data;
}

export function useEvents(mine: boolean) {
  return useResource<Listing[]>("events", mine ? "/events?mine=1" : "/events");
}
