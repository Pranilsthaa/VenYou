"use client";
import dynamic from "next/dynamic";
import { notFound, useRouter } from "next/navigation";
import { useWorkspace, useWorkspaceMutation } from "@/shared/Workspace";
import { saveVenue } from "./api";
const Designer = dynamic(() => import("./Designer"), {
  ssr: false,
  loading: () => <p>Loading venue editor…</p>,
});
export function VenueEditor({ id }: { id?: number }) {
  const data = useWorkspace();
  const save = useWorkspaceMutation(saveVenue);
  const router = useRouter();
  const venue = data.venues.find((venue) => venue.id === id);
  if (id !== undefined && !venue) notFound();
  return (
    <>
      {save.error && <p role="alert">{save.error.message}</p>}
      <Designer
        key={id ?? "new"}
        venue={venue}
        pending={save.isPending}
        save={(input) =>
          save.mutate(input, { onSuccess: () => router.replace("/venues") })
        }
      />
    </>
  );
}
