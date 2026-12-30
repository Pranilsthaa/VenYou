"use client";
import Link from "next/link";
import { QueryStatus } from "@/shared/queries";
import { useEffect, useRef } from "react";
import { date } from "@/shared/format";
import { useTickets } from "./api";
import type { TicketData } from "@/shared/models";
function Pass({ ticket }: { ticket: TicketData }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = ref.current;
    if (canvas)
      void import("qrcode").then(({ default: QR }) =>
        QR.toCanvas(canvas, ticket.code, { width: 160 }),
      );
  }, [ticket.code]);
  return (
    <section>
      <canvas ref={ref} />
      <h2>{ticket.title}</h2>
      {date(ticket.starts)}
      <p>
        {ticket.name} · Seat {ticket.label} ·{" "}
        {ticket.scanned ? "Checked in" : "Valid"}
      </p>
      <code>{ticket.code}</code>
      <p>
        <button onClick={() => navigator.clipboard.writeText(ticket.code)}>
          Copy code
        </button>{" "}
        <button onClick={() => window.print()}>Print</button>
      </p>
    </section>
  );
}

export function Tickets() {
  const query = useTickets();
  if (!query.data) return <QueryStatus query={query} />;
  const { tickets, holds } = query.data;
  return (
    <>
      {holds.map((hold) => (
        <section key={hold.id} className="row">
          <b>{hold.title}</b>
          <span>Held until {date(hold.expires)}</span>
          <i />
          <Link href={`/discover/${hold.event}`}>Resume checkout</Link>
        </section>
      ))}
      {tickets.length ? (
        tickets.map((ticket) => <Pass key={ticket.code} ticket={ticket} />)
      ) : (
        <p>Your purchased tickets will appear here.</p>
      )}
    </>
  );
}
