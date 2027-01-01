"use client";
import {
  MutationCache,
  QueryCache,
  QueryClient,
  QueryClientProvider,
} from "@tanstack/react-query";
import dynamic from "next/dynamic";
import { usePathname } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";
import { useSession } from "@/features/auth/useSession";
import { ApiError } from "@/shared/api/errors";
import { browserAuth } from "@/shared/api/session";
import { QueryStatus } from "@/shared/queries";
import { useLiveState } from "@/shared/useLiveState";
import { clearDraft } from "@/features/organization/draft";
import { Shell } from "./Shell";

const Landing = dynamic(() => import("@/features/landing/Landing"));

function login() {
  const next = window.location.pathname + window.location.search;
  window.location.replace("/login?next=" + encodeURIComponent(next));
}

function createClient() {
  function handleError(error: Error) {
    if (error instanceof ApiError && error.status === 401) login();
  }
  return new QueryClient({
    queryCache: new QueryCache({
      onError(error, query) {
        // The workspace handles session errors on navigation as well as on fetch.
        if (query.queryKey[0] === "session") return;
        handleError(error);
      },
    }),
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
  const pathname = usePathname();
  const publicHome = pathname === "/" && !session.data;
  const signedOut =
    session.error instanceof ApiError && session.error.status === 401;
  useEffect(() => {
    if (signedOut && !publicHome) login();
  }, [signedOut, publicHome]);
  if (publicHome) return <Landing />;
  if (signedOut)
    return (
      <main>
        <p role="status">Opening sign in…</p>
      </main>
    );
  if (!session.data)
    return (
      <main>
        <QueryStatus query={session} />
      </main>
    );
  return (
    <ConnectedWorkspace key={session.data.userId} {...session.data}>
      {children}
    </ConnectedWorkspace>
  );
}

function ConnectedWorkspace({
  children,
  userId,
  org,
  demo,
}: {
  children: ReactNode;
  userId: string;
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

      const { data } = auth.onAuthStateChange((event, session) => {
        if (event === "SIGNED_OUT") {
          clearDraft(userId);
          login();
        }
        if (session && userId !== session.user.id) window.location.reload();
      });
      unsubscribe = () => data.subscription.unsubscribe();
    });
    return () => {
      disposed = true;
      unsubscribe?.();
    };
  }, [demo, userId]);
  useEffect(() => {
    if (org) clearDraft(userId);
    function restore(event: PageTransitionEvent) {
      if (event.persisted) window.location.reload();
    }
    window.addEventListener("pageshow", restore);
    return () => window.removeEventListener("pageshow", restore);
  }, [org, userId]);

  return (
    <Shell org={org} demo={demo}>
      <main
        id="content"
        tabIndex={-1}
        className="px-(--gutter) pt-6 pb-[calc(100px+env(safe-area-inset-bottom))] outline-none desk:pt-9 desk:pb-16 [&>h1]:mb-5 desk:[&>h1]:mb-6.5"
      >
        {children}
      </main>
    </Shell>
  );
}
