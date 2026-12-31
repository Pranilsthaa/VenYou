import { Venues } from "@/features/venues/Venues";

import { PageHeading } from "@/shared/ui";
export const metadata = { title: "Venues" };
export default function Page() {
  return (
    <>
      <PageHeading title="Venues" href="/venues/new" action="New venue" />
      <Venues />
    </>
  );
}
