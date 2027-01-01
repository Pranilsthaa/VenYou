import type { Listing } from "@/shared/models";
export function Poster({
  show,
  compact = false,
}: {
  show: Listing;
  compact?: boolean;
}) {
  const className = compact
    ? "poster h-13.5 w-18.5 shrink-0 rounded-[7px] object-cover max-wide:h-11.5 max-wide:w-14 max-phone:h-13 max-phone:w-13.5"
    : "poster aspect-320/164 h-auto w-full object-cover";
  if (show.cover)
    return (
      <img
        className={className}
        width={320}
        height={164}
        loading="lazy"
        decoding="async"
        alt=""
        src={"/api/cover/" + show.id}
      />
    );
  const colors = [
    ["var(--color-night)", "var(--color-brand)"],
    ["var(--color-brand)", "var(--color-night)"],
    ["var(--color-dusk)", "var(--color-cream)"],
    ["var(--color-peach)", "var(--color-dusk)"],
    ["var(--color-night)", "var(--color-peach)"],
    ["var(--color-dusk)", "var(--color-peach)"],
  ];
  const [bg, ink] = colors[(show.id - 1) % colors.length];
  return (
    <svg
      className={className}
      viewBox={compact ? "64 0 232 164" : "0 0 320 164"}
      preserveAspectRatio="xMidYMid slice"
      style={{ background: bg, color: ink }}
      aria-hidden
    >
      <defs>
        <linearGradient id={"g" + show.id} x2="0" y2="1">
          <stop stopColor={ink} />
          <stop offset="1" stopColor={bg} />
        </linearGradient>
      </defs>
      {show.id % 3 === 1 ? (
        <>
          <circle cx="220" cy="87" r="78" fill={"url(#g" + show.id + ")"} />
          {Array.from({ length: 26 }, (_, i) => (
            <path
              key={i}
              d={[
                "M-10",
                60 + i * 5,
                "Q75",
                180 + i * 2,
                160,
                98 + i * 4,
                "T330",
                62 + i * 6,
              ].join(" ")}
              stroke={ink}
              fill="none"
            />
          ))}
        </>
      ) : (
        Array.from({ length: 28 }, (_, i) => (
          <rect
            key={i}
            x={105 + i * 3}
            y={-12 + i}
            width="120"
            height="164"
            rx={show.id % 3 ? 0 : 60}
            transform={"rotate(" + i * 3 + " 200 86)"}
            stroke={ink}
            fill={bg}
          />
        ))
      )}
      {!compact && (
        <text x="16" y="32" fontSize="20" fontWeight="700" fill={ink}>
          {new Date(show.starts)
            .toLocaleDateString("en-GB", {
              day: "2-digit",
              month: "short",
              timeZone: "Asia/Kathmandu",
            })
            .toUpperCase()}
        </text>
      )}
    </svg>
  );
}
