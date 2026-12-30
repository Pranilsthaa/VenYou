import { useEffect } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { apiInstance } from "./api/apiInstance";
import { ApiError } from "./api/errors";
import { workspaceKey } from "./Workspace";
import type { State } from "./models";

async function readWorkspace(signal: AbortSignal) {
  try {
    const { data } = await apiInstance.get<State>("/state", { signal });
    if (!Array.isArray(data?.events) || !Array.isArray(data?.venues)) {
      throw new ApiError("Unexpected workspace response. Please reload.");
    }
    return data;
  } catch (error) {
    // Replace the entire private snapshot when a session expires.
    if (error instanceof ApiError && error.status === 401) return null;
    throw error;
  }
}

export function useLiveState() {
  const client = useQueryClient();
  const query = useQuery({
    queryKey: workspaceKey,
    queryFn: ({ signal }) => readWorkspace(signal),
    retry: (count, error) =>
      count < 1 &&
      error instanceof ApiError &&
      (!error.status || error.status >= 500),
    refetchInterval: (query) => (query.state.data === null ? false : 15_000),
  });
  const hasWorkspace = !!query.data;
  useEffect(() => {
    if (!hasWorkspace) return;
    let disposed = false;
    let socket: import("socket.io-client").Socket | undefined;
    const refresh = () =>
      void client.invalidateQueries({ queryKey: workspaceKey });
    void import("socket.io-client")
      .then(({ io }) => {
        if (disposed) return;
        socket = io({
          path: "/api/live",
          addTrailingSlash: false,
          transports: ["polling", "websocket"],
        });
        socket.on("refresh", refresh);
        socket.io.on("reconnect", refresh);
      })
      .catch(() => {
        // The periodic query still runs if the socket chunk cannot load.
      });
    return () => {
      disposed = true;
      socket?.io.off("reconnect", refresh);
      socket?.disconnect();
    };
  }, [client, hasWorkspace]);
  return query;
}
