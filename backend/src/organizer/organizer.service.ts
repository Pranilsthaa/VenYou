import { Injectable } from "@nestjs/common";
import { InjectDrizzle } from "@nestjs/drizzle";
import { and, eq, isNull, sql } from "drizzle-orm";
import { type DB, one, requireOrganization } from "../database/database";
import { events, expenses, promotions, seats } from "../database/schema";
import { saveVenue, publish } from "./events.queries";
import type {
  Venue,
  Publication,
  Expense,
  Promotion,
  Scan,
} from "./organizer.schemas";

@Injectable()
export class OrganizerService {
  constructor(@InjectDrizzle() private readonly db: DB) {}

  async venue(staff: string, input: Venue) {
    return saveVenue(this.db, await requireOrganization(this.db, staff), input);
  }
  async publish(staff: string, input: Publication) {
    return publish(this.db, await requireOrganization(this.db, staff), input);
  }

  private async withEvent<T>(
    staff: string,
    event: number,
    write: (tx: Pick<DB, "insert">) => Promise<T>,
  ) {
    const org = await requireOrganization(this.db, staff);
    return this.db.transaction(async (tx) => {
      await one(
        tx
          .select({ id: events.id })
          .from(events)
          .where(and(eq(events.org, org), eq(events.id, event)))
          .for("share"),
      );
      return write(tx);
    });
  }

  expense(staff: string, input: Expense) {
    return this.withEvent(staff, input.event, (tx) =>
      one(tx.insert(expenses).values(input).returning({ id: expenses.id })),
    );
  }

  promo(staff: string, input: Promotion) {
    return this.withEvent(staff, input.event, (tx) =>
      one(
        tx
          .insert(promotions)
          .values(input)
          .returning({ code: promotions.code }),
      ),
    );
  }

  async scan(staff: string, { code }: Scan) {
    const org = await requireOrganization(this.db, staff);
    return one(
      this.db
        .update(seats)
        .set({ scanned: sql`now()` })
        .from(events)
        .where(
          and(
            eq(events.id, seats.event),
            eq(events.org, org),
            eq(seats.code, code),
            isNull(seats.scanned),
          ),
        )
        .returning({ label: seats.label, title: events.title }),
    );
  }
}
