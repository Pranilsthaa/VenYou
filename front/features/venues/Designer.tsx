import { Button } from "@/shared/ui";
import { useState } from "react";
import { Circle, Group, Layer, Stage, Text } from "react-konva";
import { useSeatMap } from "@/shared/useSeatMap";
import type { Seat, Venue } from "@/shared/models";
import type { VenueInput } from "./api";
export default function Designer({
  venue: initialVenue,
  pending,
  save,
}: {
  venue?: Venue;
  pending: boolean;
  save: (v: VenueInput) => void;
}) {
  // Keep the version that produced this draft even when live data changes.
  const [venue] = useState(initialVenue);
  const [grid, set] = useState<Seat[]>(venue?.layout || []);
  const [history, record] = useState<Seat[][]>([]);
  const { containerRef, scale: zoom, toggleZoom, enlarged } = useSeatMap();
  function change(next: Seat[]) {
    record([...history, grid]);
    set(next);
  }
  return (
    <section className="panel p-4.5 desk:p-6">
      <h2 className="mb-5">{venue ? venue.name : "Seating layout"}</h2>
      <form
        className="flex flex-wrap items-end gap-4 max-[651px]:[&_button]:w-full max-[651px]:[&_label]:flex-1 max-[651px]:[&_label]:min-w-25"
        onSubmit={(e) => {
          e.preventDefault();
          const d = new FormData(e.currentTarget);
          const n = Number(d.get("columns"));
          change(
            Array.from({ length: n * Number(d.get("rows")) }, (_, i) => ({
              x: 300 + ((i % n) - (n - 1) / 2) * 34,
              y: 58 + Math.floor(i / n) * 34,
              label:
                String.fromCharCode(65 + Math.floor(i / n)) + ((i % n) + 1),
            })),
          );
        }}
      >
        <label>
          Rows
          <input
            className="w-full min-[651px]:w-32.5"
            name="rows"
            type="number"
            min="1"
            max="10"
            defaultValue="6"
            required
          />
        </label>
        <label>
          Seats per row
          <input
            className="w-full min-[651px]:w-32.5"
            name="columns"
            type="number"
            min="1"
            max="16"
            defaultValue="10"
            required
          />
        </label>
        <Button>Generate grid</Button>
      </form>
      <div className="row mt-5 gap-2 border-t border-line pt-4.5">
        <p className="text-caption max-[651px]:w-full">
          {grid.length
            ? "Drag a seat to move it. Double-click or double-tap to remove it."
            : "Choose rows and seats per row, then generate the grid."}
        </p>
        <span className="flex-1" />
        <Button
          disabled={!history.length}
          onClick={() => {
            set(history.at(-1)!);
            record(history.slice(0, -1));
          }}
        >
          Undo
        </Button>{" "}
        <Button onClick={toggleZoom} disabled={!grid.length}>
          {enlarged ? "Fit layout" : "Zoom in"}
        </Button>
      </div>
      <div
        ref={containerRef}
        className="seat-canvas"
        role="region"
        aria-label="Venue layout"
        tabIndex={0}
      >
        {grid.length === 0 ? (
          <p className="grid min-h-39 place-items-center p-5 text-center">
            Your seating preview will appear here.
          </p>
        ) : (
          <Stage
            width={640 * zoom}
            height={440 * zoom}
            scaleX={zoom}
            scaleY={zoom}
          >
            <Layer x={20} y={20}>
              <Text text="S T A G E" x={270} fill="#9879ac" />
              {grid.map((s, i) => {
                const remove = () => change(grid.filter((a) => a !== s));
                return (
                  <Group
                    key={s.label}
                    x={s.x}
                    y={s.y}
                    draggable
                    onDblClick={remove}
                    onDblTap={remove}
                    onDragEnd={(e) => {
                      const x = Math.min(
                          600,
                          Math.max(0, Math.round(e.target.x() / 5) * 5),
                        ),
                        y = Math.min(
                          400,
                          Math.max(30, Math.round(e.target.y() / 5) * 5),
                        );
                      if (
                        grid.some(
                          (a) => a !== s && Math.hypot(a.x - x, a.y - y) < 30,
                        )
                      ) {
                        e.target.position({ x: s.x, y: s.y });
                        return;
                      }
                      e.target.position({ x, y });
                      change(
                        grid.map((a, j) => (i === j ? { ...s, x, y } : a)),
                      );
                    }}
                  >
                    <Circle radius={15} fill="#ff8a50" />
                    <Text
                      x={-15}
                      y={-5}
                      width={30}
                      align="center"
                      text={s.label}
                      fill="#1b1530"
                      fontSize={10}
                    />
                  </Group>
                );
              })}
            </Layer>
          </Stage>
        )}
      </div>
      <form
        className="flex flex-wrap items-end gap-4 max-[651px]:[&>*]:w-full"
        onSubmit={(e) => {
          e.preventDefault();
          const f = new FormData(e.currentTarget);
          save({
            ...venue,
            name: String(f.get("name")),
            city: String(f.get("city")),
            layout: grid,
          });
        }}
      >
        <label>
          Venue name
          <input name="name" defaultValue={venue?.name} required />
        </label>
        <label>
          City
          <input name="city" defaultValue={venue?.city} required />
        </label>
        <Button primary disabled={pending || !grid.length}>
          {pending ? "Saving…" : "Save " + grid.length + " seats"}
        </Button>
      </form>
    </section>
  );
}
