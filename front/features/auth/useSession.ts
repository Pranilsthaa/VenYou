import { useResource } from "@/shared/queries";
import type { Session } from "@/shared/models";

export function useSession() {
  return useResource<Session>("session", "/session");
}
