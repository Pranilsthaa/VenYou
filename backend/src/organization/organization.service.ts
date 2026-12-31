import {
  Injectable,
  ForbiddenException,
  ConflictException,
} from "@nestjs/common";
import { InjectDrizzle } from "@nestjs/drizzle";
import { and, eq, isNull } from "drizzle-orm";
import type { DB } from "../database/database";
import { members, organizations } from "../database/schema";
import { config } from "../config";
import type { Details, Changes } from "./organization.schemas";

function fields({ logo, ...rest }: Changes) {
  return { ...rest, logo: logo != null ? Buffer.from(logo, "base64") : logo };
}
function profile(row: typeof organizations.$inferSelect) {
  return {
    ...row,
    logo: row.logo != null ? Buffer.from(row.logo).toString("base64") : null,
  };
}
function translateConflict(error: unknown): never {
  const cause = error instanceof Error ? error.cause : undefined;
  if (cause instanceof Error && "code" in cause && cause.code === "23505")
    throw new ConflictException("That organization name is already in use.");
  throw error;
}
const alreadyJoined = () =>
  new ConflictException("You already belong to an organization.");
@Injectable()
export class OrganizationService {
  constructor(@InjectDrizzle() private readonly db: DB) {}
  async current(identity: string) {
    const [row] = await this.db
      .select({ org: organizations })
      .from(members)
      .innerJoin(organizations, eq(members.org, organizations.id))
      .where(eq(members.identity, identity));
    if (!row) throw new ForbiddenException("Organization membership required.");
    return profile(row.org);
  }
  async create(identity: string, input: Details) {
    if (config.demo)
      throw new ForbiddenException(
        "Organization setup is unavailable in demo mode.",
      );
    return this.db
      .transaction(async (tx) => {
        const [membership] = await tx
          .select({ org: members.org })
          .from(members)
          .where(eq(members.identity, identity));
        if (membership?.org != null) throw alreadyJoined();
        const [org] = await tx
          .insert(organizations)
          .values({ ...fields(input), name: input.name })
          .returning();
        // A competing transaction may have bound this identity since the read.
        // Only an unassigned legacy membership may be claimed.
        const owner = { org: org.id, role: "OWNER" as const };
        const [created] = await tx
          .insert(members)
          .values({ identity, ...owner })
          .onConflictDoUpdate({
            target: members.identity,
            set: owner,
            setWhere: isNull(members.org),
          })
          .returning();
        if (!created) throw alreadyJoined();
        return profile(org);
      })
      .catch(translateConflict);
  }
  async update(identity: string, input: Changes) {
    if (config.demo) throw new ForbiddenException();
    const owned = this.db
      .select({ org: members.org })
      .from(members)
      .where(and(eq(members.identity, identity), eq(members.role, "OWNER")));
    const [row] = await this.db
      .update(organizations)
      .set(fields(input))
      .where(eq(organizations.id, owned))
      .returning()
      .catch(translateConflict);
    if (!row)
      throw new ForbiddenException(
        "Only the owner can edit this organization.",
      );
    return profile(row);
  }
}
