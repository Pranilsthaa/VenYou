export type Seat = { label: string; x: number; y: number };
export type Venue = {
  id: number;
  name: string;
  city: string;
  layout: Seat[];
  version: number;
};
export type Show = {
  general: boolean;
  cover: boolean;
  id: number;
  title: string;
  city: string;
  name: string;
  starts: string;
  layout: Seat[];
  price: number;
  mine: boolean;
  sold: number;
  busy: string[] | null;
};
export type TicketData = {
  code: string;
  event: number;
  label: string;
  scanned: string | null;
};
type Totals = { orders: number; sales: number; costs: number; net: number };
export type State = {
  expenses: {
    event: number;
    description: string;
    amount: number;
    id: number;
  }[];
  promotions: { event: number; code: string; discount: number }[];
  demo: boolean;
  org: string | null;
  finance: Totals & { byEvent: Partial<Record<number, Totals>> };
  venues: Venue[];
  events: Show[];
  tickets: TicketData[];
  holds: (Order & { event: number; labels: string[] })[];
  bookings: {
    id: string;
    total: number;
    email: string;
    title: string;
    label: string;
    scanned: string | null;
  }[];
};
export type Order = { id: string; total: number; expires: string };
