import { routeId } from "@/app/(workspace)/routeId";
import { VenueEditor } from "@/features/venues/VenueEditor";

export const metadata = { title: "Edit venue" };

export default async function Page({ params }: PageProps<"/venues/[id]/edit">) {
  const { id } = await params;
  return (
    <>
      <h1>Edit venue</h1>
      <VenueEditor id={routeId(id)} />
    </>
  );
}
