import { queryOptions, useQuery } from "@tanstack/react-query";
import { apiInstance } from "@/shared/api/apiInstance";
import type { Session } from "@/shared/models";

export const sessionQuery = queryOptions({
  queryKey: ["session", "/session"],
  queryFn: async ({ signal }) =>
    (await apiInstance.get<Session>("/session", { signal })).data,
  staleTime: 30_000,
  refetchOnWindowFocus: "always",
});

export function useSession() {
  return useQuery(sessionQuery);
}
