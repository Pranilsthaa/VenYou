import { Stats } from "@/features/finance/Stats";
import { PageHeading } from "@/shared/ui";

import { Events } from "@/features/events/Events";
export const metadata = { title: "Live events in Nepal" };
export default function Page() {
  return (
    <>
      <PageHeading title="Overview" href="/events/new" action="Create event" />
      <Stats />
      <Events />
    </>
  );
}
