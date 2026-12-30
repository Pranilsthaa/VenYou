import { useResource } from "@/shared/queries";
import type { Hold, TicketData } from "@/shared/models";

export function useTickets() {
  return useResource<{ tickets: TicketData[]; holds: Hold[] }>(
    "tickets",
    "/tickets",
  );
}
