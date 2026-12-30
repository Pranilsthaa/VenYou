import { routeId } from "@/app/(workspace)/routeId";
import { EventDetails } from "@/features/booking/EventDetails";

export const metadata = { title: "Book" };

export default async function Page({ params }: PageProps<"/discover/[id]">) {
  const { id } = await params;
  return <EventDetails id={routeId(id)} />;
}
