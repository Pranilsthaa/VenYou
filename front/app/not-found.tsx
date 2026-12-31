import Link from "next/link";
export default function NotFound() {
  return (
    <section className="panel space-y-4 p-6">
      <h1>Page not found</h1>
      <Link className="btn" href="/">
        Return to VenueOS
      </Link>
    </section>
  );
}
