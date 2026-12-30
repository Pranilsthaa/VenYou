import { Injectable, NotFoundException } from "@nestjs/common";
import { InjectDrizzle } from "@nestjs/drizzle";
import {
  and,
  count,
  desc,
  eq,
  gt,
  isNotNull,
  isNull,
  or,
  sql,
} from "drizzle-orm";
import { config } from "../config";
import { one, requireOrganization, type DB } from "../database/database";
import {
  covers,
  events,
  expenses,
  orders,
  organizations,
  members,
  promotions,
  seats,
  venues,
} from "../database/schema";
import { summarizeFinance } from "./finance";

@Injectable()
export class WorkspaceService {
  constructor(@InjectDrizzle() private readonly db: DB) {}

  async health() {
    await this.db.execute(sql`select 1`);
    return { ready: true };
  }

  async cover(id: number) {
    const [cover] = await this.db
      .select({ jpeg: covers.jpeg })
      .from(covers)
      .where(eq(covers.event, id));
    if (!cover) throw new NotFoundException("Cover not found");
    return Buffer.from(cover.jpeg);
  }

  async session(staff: string) {
    const [membership] = await this.db
      .select({
        id: organizations.id,
        name: organizations.name,
        role: members.role,
      })
      .from(members)
      .innerJoin(organizations, eq(organizations.id, members.org))
      .where(eq(members.identity, staff));
    return {
      membership: membership ?? null,
      org: membership?.name ?? null,
      demo: config.demo,
    };
  }

  async listings(staff?: string) {
    const org =
      staff === undefined ? null : await requireOrganization(this.db, staff);
    return this.db
      .select({
        id: events.id,
        title: events.title,
        starts: events.starts,
        price: events.price,
        name: venues.name,
        city: venues.city,
        cover: sql<boolean>`${covers.event} is not null`,
        capacity: sql<number>`jsonb_array_length(${events.layout})`,
        sold: count(seats.code),
      })
      .from(events)
      .innerJoin(venues, eq(venues.id, events.venue))
      .leftJoin(covers, eq(covers.event, events.id))
      .leftJoin(seats, eq(seats.event, events.id))
      .where(org === null ? undefined : eq(events.org, org))
      .groupBy(events.id, venues.id, covers.event)
      .orderBy(events.starts);
  }

  async event(buyer: string, id: number) {
    checkId(id);
    const [show] = await this.db
      .select({
        id: events.id,
        title: events.title,
        starts: events.starts,
        price: events.price,
        name: venues.name,
        city: venues.city,
        general: events.general,
        layout: events.layout,
      })
      .from(events)
      .innerJoin(venues, eq(venues.id, events.venue))
      .where(eq(events.id, id));
    if (!show) throw new NotFoundException("Event not found");
    const [busy, holds] = await Promise.all([
      this.db
        .select({ label: seats.label })
        .from(seats)
        .innerJoin(orders, eq(orders.id, seats.booking))
        .where(
          and(
            eq(seats.event, id),
            or(isNotNull(orders.paid), gt(orders.expires, sql`now()`)),
          ),
        ),
      this.holds(buyer, id),
    ]);
    return { ...show, busy: busy.map((s) => s.label), hold: holds[0] ?? null };
  }

  private holds(buyer: string, event?: number) {
    return this.db
      .select({
        id: orders.id,
        event: events.id,
        title: events.title,
        expires: orders.expires,
        total: orders.total,
        labels: sql<
          string[]
        >`array_agg(${seats.label} order by ${seats.label})`,
      })
      .from(orders)
      .innerJoin(events, eq(events.id, orders.event))
      .innerJoin(seats, eq(seats.booking, orders.id))
      .where(
        and(
          eq(orders.buyer, buyer),
          isNull(orders.paid),
          gt(orders.expires, sql`now()`),
          event === undefined ? undefined : eq(orders.event, event),
        ),
      )
      .groupBy(orders.id, events.id)
      .orderBy(orders.expires);
  }

  async tickets(buyer: string) {
    const [tickets, holds] = await Promise.all([
      this.db
        .select({
          code: seats.code,
          label: seats.label,
          scanned: seats.scanned,
          title: events.title,
          starts: events.starts,
          name: venues.name,
        })
        .from(orders)
        .innerJoin(seats, eq(seats.booking, orders.id))
        .innerJoin(events, eq(events.id, orders.event))
        .innerJoin(venues, eq(venues.id, events.venue))
        .where(and(eq(orders.buyer, buyer), isNotNull(orders.paid)))
        .orderBy(events.starts, seats.label),
      this.holds(buyer),
    ]);
    return { tickets, holds };
  }

  async venues(staff: string) {
    const org = await requireOrganization(this.db, staff);
    return this.db
      .select({
        id: venues.id,
        name: venues.name,
        city: venues.city,
        version: venues.version,
        capacity: sql<number>`jsonb_array_length(${venues.layout})`,
      })
      .from(venues)
      .where(eq(venues.org, org))
      .orderBy(venues.id);
  }

  async venue(staff: string, id: number) {
    checkId(id);
    const org = await requireOrganization(this.db, staff);
    const [venue] = await this.db
      .select({
        id: venues.id,
        name: venues.name,
        city: venues.city,
        version: venues.version,
        layout: venues.layout,
      })
      .from(venues)
      .where(and(eq(venues.org, org), eq(venues.id, id)));
    if (!venue) throw new NotFoundException("Venue not found");
    return venue;
  }

  async attendees(staff: string) {
    const org = await requireOrganization(this.db, staff);
    return this.db
      .select({
        id: orders.id,
        email: orders.email,
        title: events.title,
        label: seats.label,
        scanned: seats.scanned,
      })
      .from(orders)
      .innerJoin(events, eq(events.id, orders.event))
      .innerJoin(seats, eq(seats.booking, orders.id))
      .where(and(eq(events.org, org), isNotNull(orders.paid)))
      .orderBy(desc(orders.paid));
  }

  async overview(staff: string) {
    const org = await requireOrganization(this.db, staff);
    // Sum orders separately so a group purchase is counted once.
    const [revenue, inventory] = await Promise.all([
      one(
        this.db
          .select({
            sales: sql<number>`coalesce(sum(${orders.total}),0)`.mapWith(
              Number,
            ),
          })
          .from(orders)
          .innerJoin(events, eq(events.id, orders.event))
          .where(and(eq(events.org, org), isNotNull(orders.paid))),
      ),
      one(
        this.db
          .select({ sold: count(seats.code), scanned: count(seats.scanned) })
          .from(seats)
          .innerJoin(events, eq(events.id, seats.event))
          .where(eq(events.org, org)),
      ),
    ]);
    return { ...revenue, ...inventory };
  }

  async finance(staff: string) {
    const org = await requireOrganization(this.db, staff);
    const owned = eq(events.org, org);
    const [paid, costs, discounts] = await Promise.all([
      this.db
        .select({
          event: events.id,
          orders: count(orders.id),
          sales: sql<number>`coalesce(sum(${orders.total}),0)`.mapWith(Number),
        })
        .from(orders)
        .innerJoin(events, eq(events.id, orders.event))
        .where(and(owned, isNotNull(orders.paid)))
        .groupBy(events.id),
      this.db
        .select({
          id: expenses.id,
          event: events.id,
          description: expenses.description,
          amount: sql<number>`coalesce(${expenses.amount},0)`,
        })
        .from(expenses)
        .innerJoin(events, eq(events.id, expenses.event))
        .where(owned),
      this.db
        .select({
          event: events.id,
          code: promotions.code,
          discount: promotions.discount,
        })
        .from(promotions)
        .innerJoin(events, eq(events.id, promotions.event))
        .where(owned),
    ]);
    return {
      ...summarizeFinance(paid, costs),
      expenses: costs,
      promotions: discounts,
    };
  }
}

function checkId(id: number) {
  if (!Number.isInteger(id) || id < 1 || id > 2147483647)
    throw new NotFoundException();
}
