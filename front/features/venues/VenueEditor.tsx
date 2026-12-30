"use client";
import dynamic from "next/dynamic";
import { useRouter } from "next/navigation";
import { QueryStatus, useWorkspaceMutation } from "@/shared/queries";
import { saveVenue, useVenue } from "./api";
const Designer = dynamic(() => import("./Designer"), {
  ssr: false,
  loading: () => <p>Loading venue editor…</p>,
});
export function VenueEditor({ id }: { id?: number }) {
  const query = useVenue(id);
  const save = useWorkspaceMutation("venues", saveVenue);
  const router = useRouter();
  if (id !== undefined && !query.data) return <QueryStatus query={query} />;
  return (
    <>
      {save.error && <p role="alert">{save.error.message}</p>}
      <Designer
        key={id ?? "new"}
        venue={query.data}
        pending={save.isPending}
        save={(input) =>
          save.mutate(input, { onSuccess: () => router.replace("/venues") })
        }
      />
    </>
  );
}
