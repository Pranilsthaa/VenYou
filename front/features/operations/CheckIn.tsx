"use client";
import { useWorkspaceMutation } from "@/shared/queries";
import { decode } from "@/shared/media";
import { useState } from "react";
import { scanTicket } from "./api";
export function CheckIn() {
  const scan = useWorkspaceMutation("admission", scanTicket);
  const [decoding, setDecoding] = useState(false);
  const [error, warn] = useState("");
  return (
    <section>
      {scan.data && (
        <p role="status">
          Admitted · {scan.data.title} · {scan.data.label}
        </p>
      )}
      {(error || scan.error) && (
        <p role="alert">{error || scan.error?.message}</p>
      )}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          const f = e.currentTarget;
          warn("");
          scan.mutate(String(new FormData(f).get("code")).trim(), {
            onSuccess: () => f.reset(),
          });
        }}
      >
        <label>
          QR photo
          <input
            type="file"
            disabled={decoding || scan.isPending}
            accept="image/*"
            capture="environment"
            onChange={async (e) => {
              const file = e.target.files?.[0];
              const field = e.target.form?.elements.namedItem(
                "code",
              ) as HTMLInputElement;
              field.value = "";
              scan.reset();
              if (!file) return;
              setDecoding(true);
              try {
                field.value = await decode(file);
                warn("");
              } catch (e) {
                warn((e as Error).message);
              } finally {
                setDecoding(false);
              }
            }}
          />
        </label>
        <label>
          Ticket code
          <input
            disabled={decoding || scan.isPending}
            name="code"
            placeholder="Scan or paste ticket code"
            required
          />
        </label>
        <button className="primary" disabled={decoding || scan.isPending}>
          Admit guest
        </button>
      </form>
    </section>
  );
}
