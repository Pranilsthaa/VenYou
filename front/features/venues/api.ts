import { apiInstance } from "@/shared/api/apiInstance";
import type { Venue } from "@/shared/models";

export type VenueInput = Venue | Omit<Venue, "id" | "version">;

export async function saveVenue(input: VenueInput) {
  return (await apiInstance.post<{ id: number }>("/venue", input)).data;
}
