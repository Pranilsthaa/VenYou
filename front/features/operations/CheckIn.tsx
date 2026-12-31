"use client";
import { Button } from "@/shared/ui";
import { useWorkspaceMutation } from "@/shared/queries";
import { decode } from "@/shared/media";
import { useRef, useState } from "react";
import { CircleCheck, ScanLine } from "lucide-react";
import { scanTicket } from "./api";

export function CheckIn() {
  const scan = useWorkspaceMutation("admission", scanTicket);
  const [decoding, setDecoding] = useState(false);
  const [error, warn] = useState("");
  const field = useRef<HTMLInputElement>(null);
  const pending = decoding || scan.isPending;
  return (
    <section className="panel max-w-[550px] p-[clamp(18px,2.7vw,36px)]">
      <h2>Admit a guest</h2>
      <p className="mt-1.5 text-caption">
        Read the QR code from a photo or enter the code printed on the ticket.
      </p>
      <form
        className="mt-6 grid grid-cols-1 gap-5.5"
        aria-busy={pending}
        onSubmit={(e) => {
          e.preventDefault();
          if (pending) return;
          const form = e.currentTarget;
          warn("");
          scan.mutate(String(new FormData(form).get("code")).trim(), {
            onSuccess: () => form.reset(),
            onSettled: () =>
              requestAnimationFrame(() => field.current?.focus()),
          });
        }}
      >
        <label className="cursor-pointer justify-items-center gap-2.5 rounded-xl border border-dashed border-control bg-canvas px-3.5 py-6.5 text-center hover:border-accent">
          <ScanLine className="text-accent" size={30} aria-hidden />
          QR photo
          <input
            className="w-57.5 border-0 bg-transparent p-0"
            type="file"
            name="photo"
            disabled={pending}
            accept="image/*"
            capture="environment"
            onChange={async (e) => {
              const file = e.target.files?.[0];
              if (!file || !field.current) return;
              field.current.value = "";
              e.target.value = "";
              scan.reset();
              warn("");
              setDecoding(true);
              try {
                const code = await decode(file);
                if (field.current) field.current.value = code;
              } catch (error) {
                warn((error as Error).message);
              } finally {
                setDecoding(false);
              }
            }}
          />
        </label>
        <label>
          Ticket code
          <input
            ref={field}
            disabled={pending}
            name="code"
            autoComplete="off"
            spellCheck={false}
            placeholder="Paste or enter ticket code…"
            required
            onChange={() => {
              warn("");
              if (scan.data || scan.error) scan.reset();
            }}
          />
        </label>
        {scan.data && (
          <p role="status" className="flex items-center gap-2.5 font-semibold">
            <CircleCheck aria-hidden size={18} />
            Admitted · {scan.data.title} · {scan.data.label}
          </p>
        )}
        {(error || scan.error) && (
          <p role="alert">{error || scan.error?.message}</p>
        )}
        <Button primary disabled={pending}>
          {decoding
            ? "Reading photo…"
            : scan.isPending
              ? "Checking ticket…"
              : "Admit guest"}
        </Button>
      </form>
    </section>
  );
}
