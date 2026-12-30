import Link from "next/link";

export default function MissingVenue() {
  return (
    <section>
      <h1>Venue not found</h1>
      <Link href="/venues">Back to venues</Link>
    </section>
  );
}
