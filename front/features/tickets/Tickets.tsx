"use client";
import { Button, EmptyState } from "@/shared/ui";
import Link from "next/link";
import { QueryStatus } from "@/shared/queries";
import { Copy, Printer, Ticket } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { date } from "@/shared/format";
import { useTickets } from "./api";
import type { TicketData } from "@/shared/models";
function Pass({ ticket }: { ticket: TicketData }) {
  const [message, setMessage] = useState("");
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = ref.current;
    if (canvas)
      void import("qrcode").then(({ default: QR }) =>
        QR.toCanvas(canvas, ticket.code, { width: 160 }),
      );
  }, [ticket.code]);
  return (
    <section className="panel mb-5 grid max-w-[790px] grid-cols-1 items-center gap-4.5 overflow-hidden border-t-4 border-t-action p-4.5 text-center min-[651px]:grid-cols-[190px_minmax(0,1fr)] min-[651px]:gap-7 min-[651px]:text-left desk:p-6">
      <div className="grid place-items-center border-b border-dashed border-control pb-4.5 min-[651px]:border-r min-[651px]:border-b-0 min-[651px]:py-3.5 min-[651px]:pr-7">
        <canvas
          className="rounded-lg"
          ref={ref}
          width="160"
          height="160"
          aria-label="Ticket QR code"
        />
      </div>
      <div>
        <h2>{ticket.title}</h2>
        <time className="mt-2 mb-1 block" dateTime={ticket.starts}>
          {date(ticket.starts)}
        </time>
        <p>
          {ticket.name} · Seat {ticket.label} ·{" "}
          {ticket.scanned ? "Checked in" : "Valid"}
        </p>
        <code className="my-3.5 block text-caption wrap-anywhere select-all">
          {ticket.code}
        </code>
        <div className="row max-[651px]:justify-center print:hidden">
          <Button
            onClick={async () => {
              try {
                await navigator.clipboard.writeText(ticket.code);
                setMessage("Code copied");
              } catch {
                setMessage("Select and copy the code above.");
              }
            }}
          >
            <Copy size={15} aria-hidden /> Copy code
          </Button>
          <Button onClick={() => window.print()}>
            <Printer size={15} aria-hidden />
            Print
          </Button>
        </div>
        <span
          className="mt-3 block text-caption empty:hidden print:hidden"
          role="status"
        >
          {message}
        </span>
      </div>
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
        <section key={hold.id} className="row panel mb-5 p-4.5 desk:p-6">
          <b className="wrap-anywhere">{hold.title}</b>
          <span>Held until {date(hold.expires)}</span>
          <span className="flex-1" />
          <Link href={`/discover/${hold.event}`}>Resume checkout</Link>
        </section>
      ))}
      {tickets.length
        ? tickets.map((ticket) => <Pass key={ticket.code} ticket={ticket} />)
        : !holds.length && (
            <EmptyState
              icon={Ticket}
              title="No tickets yet"
              description="Once you book an event, your ticket and QR code will appear here."
            >
              <Link className="btn btn-primary" href="/discover">
                Find an event
              </Link>
            </EmptyState>
          )}
    </>
  );
}
