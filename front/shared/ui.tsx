import type { ComponentProps, ReactNode } from "react";
import type { Route } from "next";
import Link from "next/link";
import { Plus, type LucideIcon } from "lucide-react";

export function Button({
  primary,
  className = "",
  ...props
}: ComponentProps<"button"> & { primary?: boolean }) {
  return (
    <button
      className={`btn ${primary ? "btn-primary" : ""} ${className}`}
      {...props}
    />
  );
}

export function PageHeading({
  title,
  href,
  action,
}: {
  title: string;
  href: Route;
  action: string;
}) {
  return (
    <div className="row mb-5 justify-between gap-2 desk:mb-6.5">
      <h1>{title}</h1>
      <Link
        className="btn btn-primary shrink-0 max-desk:gap-1.5 max-desk:px-3 max-desk:text-caption"
        href={href}
      >
        <Plus size={17} aria-hidden />
        {action}
      </Link>
    </div>
  );
}

export function EmptyState({
  title,
  icon: Icon,
  children,
  description,
}: {
  title: string;
  icon?: LucideIcon;
  children?: ReactNode;
  description?: string;
}) {
  return (
    <section className="panel flex flex-col items-center gap-3 p-[clamp(26px,5vw,60px)] text-center">
      {Icon && <Icon size={26} className="text-muted" aria-hidden />}
      <h2 className="text-xl">{title}</h2>
      {description && <p className="max-w-[48ch]">{description}</p>}
      {children}
    </section>
  );
}

export function Metrics({
  items,
}: {
  items: { label: string; value: string | number; icon?: LucideIcon }[];
}) {
  return (
    <dl className="panel mb-6 grid grid-cols-2 border-dusk bg-dusk text-cream min-[1001px]:mb-9 min-[1001px]:grid-cols-4 min-[1001px]:py-6">
      {items.map(({ label, value, icon: Icon }) => (
        <div
          key={label}
          className="border-cream/25 p-4 even:border-l max-[481px]:px-3 max-[481px]:py-3.5 max-[1001px]:nth-[n+3]:border-t min-[1001px]:border-l min-[1001px]:px-[clamp(16px,2vw,32px)] min-[1001px]:py-0 min-[1001px]:first:border-l-0"
        >
          <dt className="flex items-center gap-2 text-caption font-medium text-cream max-[481px]:gap-1.5 max-[481px]:text-xs">
            {Icon && (
              <Icon
                size={16}
                className="text-peach max-[366px]:hidden"
                aria-hidden
              />
            )}
            {label}
          </dt>
          <dd className="mt-2.75 text-[clamp(22px,2vw,30px)] leading-tight font-[610] tracking-[-.04em] wrap-anywhere max-[481px]:mt-1.75">
            {value}
          </dd>
        </div>
      ))}
    </dl>
  );
}
