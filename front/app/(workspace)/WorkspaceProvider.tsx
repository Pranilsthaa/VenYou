"use client";
import {
  MutationCache,
  QueryCache,
  QueryClient,
  QueryClientProvider,
} from "@tanstack/react-query";
import { useEffect, useState, type ReactNode } from "react";
import { useSession } from "@/features/auth/useSession";
import { ApiError } from "@/shared/api/errors";
import { browserAuth } from "@/shared/api/session";
import { QueryStatus } from "@/shared/queries";
import { useLiveState } from "@/shared/useLiveState";
import { Shell } from "./Shell";

function login() {
  const next = window.location.pathname + window.location.search;
  window.location.replace("/login?next=" + encodeURIComponent(next));
}

function createClient() {
  function handleError(error: Error) {
    if (error instanceof ApiError && error.status === 401) login();
  }
  return new QueryClient({
    queryCache: new QueryCache({ onError: handleError }),
    mutationCache: new MutationCache({ onError: handleError }),
    defaultOptions: {
      queries: {
        retry: (count, error) =>
          count < 1 &&
          error instanceof ApiError &&
          (!error.status || error.status >= 500),
      },
    },
  });
}

export function WorkspaceProvider({ children }: { children: ReactNode }) {
  const [client] = useState(createClient);
  return (
    <QueryClientProvider client={client}>
      <Workspace>{children}</Workspace>
    </QueryClientProvider>
  );
}

function Workspace({ children }: { children: ReactNode }) {
  const session = useSession();
  if (!session.data)
    return (
      <main>
        <QueryStatus query={session} />
      </main>
    );
  return <ConnectedWorkspace {...session.data}>{children}</ConnectedWorkspace>;
}

function ConnectedWorkspace({
  children,
  org,
  demo,
}: {
  children: ReactNode;
  org: string | null;
  demo: boolean;
}) {
  useLiveState();
  useEffect(() => {
    if (demo) return;
    let disposed = false;
    let unsubscribe: (() => void) | undefined;
    void browserAuth().then((auth) => {
      if (!auth || disposed) return;
      let identity: string | undefined;
      const { data } = auth.onAuthStateChange((event, session) => {
        if (event === "SIGNED_OUT") login();
        if (identity && session && identity !== session.user.id)
          window.location.reload();
        identity = session?.user.id;
      });
      unsubscribe = () => data.subscription.unsubscribe();
    });
    return () => {
      disposed = true;
      unsubscribe?.();
    };
  }, [demo]);

  return (
    <Shell org={org} demo={demo}>
      <main>{children}</main>
    </Shell>
  );
}
