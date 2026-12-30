import { useResource } from "@/shared/queries";
import { apiInstance } from "@/shared/api/apiInstance";
import type { VenueSummary, Venue } from "@/shared/models";

export type VenueInput = Venue | Omit<Venue, "id" | "version">;

export async function saveVenue(input: VenueInput) {
  return (await apiInstance.post<{ id: number }>("/venue", input)).data;
}

export function useVenues() {
  return useResource<VenueSummary[]>("venues", "/venues");
}

export function useVenue(id?: number) {
  return useResource<Venue>("venue", `/venues/${id}`, id !== undefined);
}
