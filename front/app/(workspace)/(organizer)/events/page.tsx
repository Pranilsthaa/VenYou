import { Events } from "@/features/events/Events";
import { PageHeading } from "@/shared/ui";

export const metadata = { title: "Events" };
export default function Page() {
  return (
    <>
      <PageHeading title="Events" href="/events/new" action="Create event" />
      <Events />
    </>
  );
}
