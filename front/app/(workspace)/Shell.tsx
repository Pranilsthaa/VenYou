import { useRef, useState, type ReactNode } from "react";
import { useMutation } from "@tanstack/react-query";
import { Brand } from "@/shared/Brand";
import { signOut } from "@/features/auth/api";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Building2,
  LayoutDashboard,
  LogOut,
  CalendarDays,
  Armchair,
  ScanLine,
  Compass,
  Ticket,
  Users,
  Sun,
  Moon,
  PanelLeft,
  ChevronRight,
  Wallet,
  Menu,
  X,
} from "lucide-react";

const workspace = [
  { href: "/", name: "Overview", icon: LayoutDashboard },
  { href: "/events", name: "Events", icon: CalendarDays },
  { href: "/venues", name: "Venues", icon: Armchair },
  { href: "/attendees", name: "Attendees", icon: Users },
  { href: "/check-in", name: "Check-in", icon: ScanLine },
  { href: "/finance", name: "Finance & promotions", icon: Wallet },
] as const;
const boxOffice = [
  { href: "/discover", name: "Discover", icon: Compass },
  { href: "/tickets", name: "My tickets", icon: Ticket },
] as const;
const setup = {
  href: "/onboarding/organizer",
  name: "Become an organizer",
  icon: Building2,
} as const;
type Item =
  (typeof workspace)[number] | (typeof boxOffice)[number] | typeof setup;
const mobileItem =
  "flex flex-col items-center justify-center flex-1 min-h-13 gap-1 px-0 py-1.5 text-center text-[11px] max-[356px]:text-[10px] leading-tight font-medium text-muted data-[active=true]:bg-brand data-[active=true]:text-night rounded-lg data-[active=true]:font-semibold";
const navItem =
  "flex items-center gap-3 rounded-lg px-3 py-2.75 font-medium tracking-[-.012em] text-muted hover:text-ink hover:bg-canvas data-[active=true]:bg-brand data-[active=true]:text-night data-[active=true]:font-semibold max-[1051px]:gap-2 max-[1051px]:text-caption";
const iconButton =
  "grid size-9 shrink-0 place-items-center rounded-lg text-muted hover:bg-canvas hover:text-ink max-desk:h-10.5";
const groupTitle =
  "mx-3 mt-6.5 mb-2.25 text-[11px] font-semibold tracking-[.07em] uppercase text-muted";

const shortcuts = [workspace[0], workspace[1], workspace[4], boxOffice[0]];

function prefersDark() {
  if (typeof window === "undefined") return false;
  try {
    const saved = localStorage.getItem("venueos:theme");
    if (saved) return saved === "dark";
  } catch {
    // Private browsing can restrict storage.
  }
  return matchMedia("(prefers-color-scheme: dark)").matches;
}

export function Shell({
  org,
  demo,
  children,
}: {
  org: string | null;
  demo: boolean;
  children: ReactNode;
}) {
  const logout = useMutation({ mutationFn: signOut, networkMode: "always" });
  const pathname = usePathname();
  const current = [...workspace, ...boxOffice, setup].find(
    ({ href }) => pathname === href || pathname.startsWith(href + "/"),
  );
  const [dark, theme] = useState(prefersDark);
  const [small, collapse] = useState(false);
  const menu = useRef<HTMLDialogElement>(null);
  const buyerLinks = org || demo ? boxOffice : [...boxOffice, setup];
  const identity = org || "Buyer";
  const initials = identity
    .split(/\s+/)
    .slice(0, 2)
    .map((word) => word[0])
    .join("")
    .toUpperCase();
  function changeTheme() {
    theme(!dark);
    try {
      localStorage.setItem("venueos:theme", dark ? "light" : "dark");
    } catch {
      // Keep the choice for this visit.
    }
  }
  function item(
    { href, name, icon: Icon }: Item,
    position: "sidebar" | "mobile" | "menu",
  ) {
    const collapsed = position === "sidebar" && small;
    return (
      <Link
        key={href}
        href={href}
        title={name}
        aria-label={name}
        aria-current={pathname === href ? "page" : undefined}
        data-active={current?.href === href}
        className={
          position === "mobile"
            ? mobileItem + (href === setup.href ? " grow-[1.4]" : "")
            : navItem + (collapsed ? " justify-center px-0!" : "")
        }
        onClick={() => menu.current?.close()}
      >
        <Icon size={18} aria-hidden />
        {!collapsed && <span>{name}</span>}
      </Link>
    );
  }

  return (
    <div
      className={`workspace min-h-svh bg-canvas text-ink tabular-nums [--gutter:clamp(24px,3.4vw,56px)] max-desk:[--gutter:18px] max-[356px]:[--gutter:14px] ${dark ? "dark" : ""} ${small ? "[--side:78px]" : "[--side:244px] max-[1051px]:[--side:214px]"}`}
    >
      <a
        className="fixed top-2.5 left-2.5 z-10 bg-surface p-3 not-focus:sr-only"
        href="#content"
      >
        Skip to content
      </a>
      <aside className="fixed inset-y-0 left-0 hidden w-(--side) flex-col overflow-auto border-r border-line bg-surface px-3.5 desk:flex max-[1051px]:px-2.5 print:hidden!">
        <div
          className={`flex min-h-18 items-center ${small ? "justify-center" : "px-3"}`}
        >
          {small ? (
            <img src="/icon.svg" width="32" height="32" alt="VenYou" />
          ) : (
            <Brand inverse={dark} className="w-34" />
          )}
        </div>
        <nav
          className={`flex flex-col ${small ? "mt-4 gap-2" : "gap-0.75"}`}
          aria-label="Main"
        >
          {org && (
            <>
              {!small && <small className={groupTitle}>Workspace</small>}
              {workspace.map((link) => item(link, "sidebar"))}
            </>
          )}
          {!small && <small className={groupTitle}>Box office</small>}
          {buyerLinks.map((link) => item(link, "sidebar"))}
        </nav>
        <footer
          className={`mt-auto flex items-center gap-2.5 border-t border-line py-5 ${small ? "justify-center" : "px-2.25"}`}
        >
          <b
            className="grid size-9 shrink-0 place-items-center rounded-full bg-soft text-caption font-semibold text-accent"
            aria-hidden
          >
            {initials}
          </b>
          {!small && (
            <div className="min-w-0">
              <strong
                className="block truncate text-caption font-semibold"
                title={identity}
              >
                {identity}
              </strong>
              <span className="text-xs text-muted">
                {demo ? "Local demo" : org ? "Organizer" : "Personal account"}
              </span>
            </div>
          )}
        </footer>
      </aside>
      <nav
        className="fixed inset-x-0 bottom-0 z-5 flex border-t border-line bg-surface px-1 pt-1.25 pb-[calc(5px+env(safe-area-inset-bottom))] desk:hidden print:hidden"
        aria-label="Main"
      >
        {org ? (
          <>
            {shortcuts.map((link) => item(link, "mobile"))}
            <button
              aria-haspopup="dialog"
              className={mobileItem}
              data-active={
                !shortcuts.some((link) => link.href === current?.href)
              }
              onClick={() => menu.current?.showModal()}
            >
              <Menu size={19} aria-hidden />
              More
            </button>
          </>
        ) : (
          buyerLinks.map((link) => item(link, "mobile"))
        )}
      </nav>
      {org && (
        <dialog
          className="m-auto w-[min(360px,94%)] overscroll-contain rounded-2xl bg-surface text-ink backdrop:bg-night/50"
          ref={menu}
          aria-labelledby="more-title"
          onClick={(e) => {
            if (e.target === e.currentTarget) menu.current?.close();
          }}
        >
          <div className="p-4">
            <div className="row mb-2.5 justify-between pl-2.5">
              <h2 id="more-title">More</h2>
              <button
                className={iconButton}
                aria-label="Close menu"
                onClick={() => menu.current?.close()}
              >
                <X size={18} />
              </button>
            </div>
            {[workspace[2], workspace[3], workspace[5], boxOffice[1]].map(
              (link) => item(link, "menu"),
            )}
          </div>
        </dialog>
      )}
      <div className="desk:ml-(--side) print:ml-0!">
        <header className="flex h-14 items-center gap-1.25 border-b border-line bg-surface pr-2.5 pl-(--gutter) text-caption text-muted desk:h-16 desk:gap-2.5 desk:px-[calc(var(--gutter)-8px)] print:hidden">
          <button
            className={iconButton + " mr-1 max-desk:hidden"}
            aria-label="Toggle sidebar"
            title="Toggle sidebar"
            aria-expanded={!small}
            onClick={() => collapse(!small)}
          >
            <PanelLeft size={17} />
          </button>
          <img
            className="mr-1.25 desk:hidden"
            src="/icon.svg"
            width="27"
            height="27"
            alt="VenYou"
          />
          <span className="truncate max-desk:max-w-[34vw] max-[501px]:hidden">
            {org || "VenYou"}
          </span>
          <ChevronRight className="max-[501px]:hidden" size={14} aria-hidden />
          <span className="max-w-[60vw] truncate font-[540] text-ink min-[501px]:max-w-[44%] desk:shrink-0">
            {current === setup ? "Organizer setup" : current?.name}
          </span>
          <span className="flex-1" />
          <button
            className={iconButton}
            aria-label="Change theme"
            title={dark ? "Use light theme" : "Use dark theme"}
            aria-pressed={dark}
            onClick={changeTheme}
          >
            {dark ? <Sun size={18} /> : <Moon size={18} />}
          </button>
          {!demo && (
            <button
              className={iconButton}
              aria-label="Sign out"
              title="Sign out"
              disabled={logout.isPending}
              onClick={() => logout.mutate()}
            >
              <LogOut size={18} />
            </button>
          )}
        </header>
        {logout.error && <p role="alert">{logout.error.message}</p>}
        {children}
      </div>
    </div>
  );
}
