import Link from "next/link";

export default function MissingEvent() {
  return (
    <section>
      <h1>Event not found</h1>
      <Link href="/discover">Back to Discover</Link>
    </section>
  );
}
