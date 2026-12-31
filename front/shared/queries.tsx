"use client";
import {
  useMutation,
  useQuery,
  useQueryClient,
  type QueryClient,
  type UseQueryResult,
} from "@tanstack/react-query";
import { notFound } from "next/navigation";
import { apiInstance } from "./api/apiInstance";
import { ApiError } from "./api/errors";

const changes = {
  inventory: ["event", "tickets"],
  sales: ["event", "tickets", "events", "overview", "attendees", "finance"],
  admission: ["attendees", "tickets", "overview"],
  finance: ["finance"],
  venues: ["venues", "venue", "events", "event", "tickets"],
  events: ["events"],
} as const;
type Topic = keyof typeof changes;
type Resource = (typeof changes)[Topic][number];

export function useResource<T>(
  resource: Resource,
  url: string,
  enabled = true,
) {
  return useQuery({
    queryKey: [resource, url],
    enabled,
    queryFn: async ({ signal }) =>
      (await apiInstance.get<T>(url, { signal })).data,
    staleTime: resource === "event" || resource === "tickets" ? 0 : 30_000,
    // Expiring seat holds change without a write or socket notification.
    refetchInterval:
      resource === "event" || resource === "tickets" ? 15_000 : false,
  });
}

export function QueryStatus({ query }: { query: UseQueryResult<unknown> }) {
  if (query.error instanceof ApiError && query.error.status === 404) notFound();
  if (query.error || query.isPaused)
    return (
      <p role="alert">
        {query.isPaused ? "You’re offline." : query.error?.message}
        <button
          className="btn ml-2"
          disabled={query.isFetching}
          onClick={() => void query.refetch()}
        >
          Try again
        </button>
      </p>
    );
  return <p role="status">Loading…</p>;
}

export function refresh(client: QueryClient, topic: Topic) {
  if (!Object.hasOwn(changes, topic)) return;
  return Promise.all(
    changes[topic].map((resource) =>
      client.invalidateQueries({ queryKey: [resource] }),
    ),
  );
}

export function useWorkspaceMutation<Input, Result>(
  topic: Topic,
  mutationFn: (input: Input) => Promise<Result>,
) {
  const client = useQueryClient();
  return useMutation({
    mutationKey: [topic],
    mutationFn,
    networkMode: "always",
    retry: false,
    gcTime: 0,
    async onSettled(_, error) {
      if (error instanceof ApiError && error.status === 401) return;
      // The server may have committed a write even when its response was lost.
      await refresh(client, topic);
    },
  });
}
