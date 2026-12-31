"use client";
import Link from "next/link";
export default function ErrorPage({ retry }: { retry: () => void }) {
  return (
    <section className="panel space-y-4 p-6">
      <h1>This page couldn’t load</h1>
      <button className="btn btn-primary" onClick={retry}>
        Try again
      </button>{" "}
      <Link className="btn" href="/discover">
        Discover events
      </Link>
    </section>
  );
}
