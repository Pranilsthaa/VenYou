import { useResource } from "@/shared/queries";
import type { Attendee } from "@/shared/models";
import { apiInstance } from "@/shared/api/apiInstance";

export async function scanTicket(code: string) {
  return (
    await apiInstance.post<{ title: string; label: string }>("/scan", { code })
  ).data;
}

export function useAttendees() {
  return useResource<Attendee[]>("attendees", "/attendees");
}
