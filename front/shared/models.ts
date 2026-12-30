export type Session = {
  userId: string;
  email: string | null;
  membership: {
    id: number;
    name: string;
    role: "OWNER" | "ADMIN" | "STAFF";
  } | null;
  org: string | null;
  demo: boolean;
};
export type Seat = { label: string; x: number; y: number };
export type Venue = {
  id: number;
  name: string;
  city: string;
  layout: Seat[];
  version: number;
};
export type VenueSummary = Omit<Venue, "layout"> & { capacity: number };

type EventInfo = {
  id: number;
  title: string;
  city: string;
  name: string;
  starts: string;
  price: number;
};
export type Listing = EventInfo & {
  cover: boolean;
  sold: number;
  capacity: number;
};
export type Show = EventInfo & {
  general: boolean;
  layout: Seat[];
  busy: string[];
  hold: Hold | null;
};
export type Order = { id: string; total: number; expires: string };
export type Hold = Order & { event: number; title: string; labels: string[] };
export type TicketData = Pick<EventInfo, "title" | "starts" | "name"> & {
  code: string;
  label: string;
  scanned: string | null;
};
export type Attendee = {
  id: string;
  email: string;
  title: string;
  label: string;
  scanned: string | null;
};
type Totals = { orders: number; sales: number; costs: number; net: number };
export type FinanceReport = Totals & {
  byEvent: Partial<Record<number, Totals>>;
  expenses: {
    event: number;
    description: string;
    amount: number;
    id: number;
  }[];
  promotions: { event: number; code: string; discount: number }[];
};
