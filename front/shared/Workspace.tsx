"use client";
import { createContext, useContext } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { ApiError } from "./api/errors";
import type { State } from "./models";

export const workspaceKey = ["workspace"] as const;
export const WorkspaceContext = createContext<State | null>(null);

export function useWorkspace() {
  const data = useContext(WorkspaceContext);
  if (!data) throw new Error("Workspace provider is missing");
  return data;
}

export function useWorkspaceMutation<Input, Result>(
  mutationFn: (input: Input) => Promise<Result>,
) {
  const client = useQueryClient();
  return useMutation({
    mutationFn,
    // Never queue an expired checkout or replay a write after reconnection.
    networkMode: "always",
    retry: false,
    gcTime: 0,
    async onSettled(_, error) {
      if (error instanceof ApiError && error.status === 401) {
        await client.cancelQueries({ queryKey: workspaceKey });
        client.setQueryData(workspaceKey, null);
        return;
      }
      // A conflict or lost response can also mean inventory changed.
      await client.invalidateQueries({ queryKey: workspaceKey });
    },
  });
}
