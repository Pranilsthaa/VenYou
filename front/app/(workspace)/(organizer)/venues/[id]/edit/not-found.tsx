import Link from "next/link";

export default function MissingVenue() {
  return (
    <section className="panel space-y-4 p-6">
      <h1>Venue not found</h1>
      <Link className="btn" href="/venues">
        Back to venues
      </Link>
    </section>
  );
}
