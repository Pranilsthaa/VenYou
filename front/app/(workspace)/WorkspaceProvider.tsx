"use client";
import {
  QueryClient,
  QueryClientProvider,
  useQueryClient,
} from "@tanstack/react-query";
import { useEffect, useState, type ReactNode } from "react";
import { SignIn } from "@/features/auth/SignIn";
import { browserAuth } from "@/shared/api/session";
import { Shell } from "./Shell";
import { useLiveState } from "@/shared/useLiveState";
import { WorkspaceContext, workspaceKey } from "@/shared/Workspace";

export function WorkspaceProvider({ children }: { children: ReactNode }) {
  const [client] = useState(() => new QueryClient());
  return (
    <QueryClientProvider client={client}>
      <Workspace>{children}</Workspace>
    </QueryClientProvider>
  );
}

function Workspace({ children }: { children: ReactNode }) {
  const client = useQueryClient();
  const { data, error, refetch, isFetching, isPaused } = useLiveState();

  useEffect(() => {
    let disposed = false;
    let unsubscribe: (() => void) | undefined;
    void browserAuth()
      .then((auth) => {
        if (!auth || disposed) return;
        let identity: string | undefined;
        const { data } = auth.onAuthStateChange((event, session) => {
          const next = session?.user.id;
          if (
            event !== "INITIAL_SESSION" &&
            (event === "SIGNED_OUT" || identity !== next)
          ) {
            void client.resetQueries({ queryKey: workspaceKey });
          }
          identity = next;
        });
        unsubscribe = () => data.subscription.unsubscribe();
      })
      .catch(() => {
        // The same client is required for /state. The query exposes initialization errors.
      });
    return () => {
      disposed = true;
      unsubscribe?.();
    };
  }, [client]);

  const failure = (error || isPaused) && (
    <div role="alert">
      {isPaused ? "You’re offline." : error?.message}{" "}
      <button disabled={isFetching} onClick={() => void refetch()}>
        Try again
      </button>
    </div>
  );
  if (data === null)
    return (
      <SignIn
        onSuccess={() => {
          if (client.getQueryData(workspaceKey) === null)
            void client.resetQueries({ queryKey: workspaceKey });
        }}
      />
    );
  if (!data)
    return (
      <main>
        <h1>VenueOS</h1>
        {failure || <p role="status">Opening workspace…</p>}
      </main>
    );
  return (
    <WorkspaceContext.Provider value={data}>
      <Shell org={data.org} demo={data.demo}>
        <main>
          {failure}
          {children}
        </main>
      </Shell>
    </WorkspaceContext.Provider>
  );
}
