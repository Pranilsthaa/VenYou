import { useMutation, useQueryClient } from "@tanstack/react-query";
import { apiInstance } from "@/shared/api/apiInstance";
import { ApiError } from "@/shared/api/errors";
import { sessionQuery } from "@/features/auth/useSession";
import { clearDraft, type Details } from "./draft";

export function useCreateOrganization(userId: string) {
  const client = useQueryClient();

  async function checkMembership() {
    await client.cancelQueries({ queryKey: sessionQuery.queryKey });
    const session = await client.fetchQuery({
      ...sessionQuery,
      staleTime: 0,
      retry: false,
      networkMode: "always",
    });
    if (session.userId !== userId) {
      window.location.reload();
      throw Error("Your account has changed.");
    }
    if (session.membership) clearDraft(userId);
    return session.membership;
  }
  return useMutation({
    mutationKey: ["create-organization"],
    networkMode: "always",
    gcTime: 0,
    retry: false,
    async mutationFn(input: Details) {
      // Never replay a write. Reconcile even after a refresh or a lost response.
      if (await checkMembership()) return;
      let failure: unknown;
      try {
        await apiInstance.post("/organizations", {
          ...input,
          logo: input.logo || null,
        });
        clearDraft(userId);
      } catch (error) {
        if (error instanceof ApiError && error.status === 401) throw error;
        failure = error;
      }
      if (await checkMembership()) return;
      throw (
        failure ??
        new Error(
          "We couldn’t confirm your membership. Check your connection and try again.",
        )
      );
    },
  });
}
