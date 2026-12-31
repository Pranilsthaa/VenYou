import Link from "next/link";

export default function MissingEvent() {
  return (
    <section className="panel space-y-4 p-6">
      <h1>Event not found</h1>
      <Link className="btn" href="/discover">
        Back to Discover
      </Link>
    </section>
  );
}
