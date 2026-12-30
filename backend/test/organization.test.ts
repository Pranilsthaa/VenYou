import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import { ConflictException, ForbiddenException } from "@nestjs/common";
import { eq, like } from "drizzle-orm";
import { config, databaseUrl } from "../src/config";
import { open } from "../src/database/database";
import { members, organizations } from "../src/database/schema";
import { setup } from "../src/database/setup";
import { OrganizationService } from "../src/organization/organization.service";
import { changes, details } from "../src/organization/organization.schemas";
import { WorkspaceService } from "../src/workspace/workspace.service";
const schema = "onboarding_" + crypto.randomUUID().replaceAll("-", "");
const db = open(databaseUrl({ test: true }), "-c search_path=" + schema);
const service = new OrganizationService(db);
const session = new WorkspaceService(db);
const input = details.parse({
  name: "  Valley    Arts ",
  type: "Club or community",
  contactEmail: "Host@example.org",
  phone: "+977 981-234-5678",
  city: "Patan",
});
before(async () => {
  config.demo = false;
  await setup(db, false, schema);
});
after(async () => {
  try {
    await db.$client.query(`DROP SCHEMA IF EXISTS "${schema}" CASCADE`);
  } finally {
    await db.$client.end();
  }
});
test("validation rejects client permissions and malformed fields", () => {
  for (const patch of [
    { name: "  " },
    { role: "OWNER" },
    { identity: "other" },
    { org: 9 },
    { contactEmail: "bad" },
    { phone: "1234" },
    { type: "Unknown" },
    { description: "x".repeat(501) },
    { website: "javascript:alert(1)" },
  ]) {
    assert.equal(details.safeParse({ ...input, ...patch }).success, false);
    assert.equal(changes.safeParse(patch).success, false);
  }
  assert.equal(changes.safeParse({}).success, false);
});
test("buyer becomes owner, preserves optional fields and cannot join twice", async () => {
  assert.equal((await session.session("host")).membership, null);
  const org = await service.create("host", { ...input, description: "Nepal" });
  assert.equal(org.phone, "+9779812345678");
  assert.equal(org.name, "Valley Arts");
  assert.equal(org.contactEmail, "host@example.org");
  assert.deepEqual((await session.session("host")).membership, {
    id: org.id,
    name: org.name,
    role: "OWNER",
  });
  await assert.rejects(
    service.create("host", { ...input, name: "New" }),
    ConflictException,
  );
  await assert.rejects(
    service.create("another", { ...input, name: "  vaLley    ARTS " }),
    ConflictException,
  );
  const changed = await service.update(
    "host",
    changes.parse({ city: "Kathmandu" }),
  );
  assert.equal(changed.description, "Nepal");
  assert.equal(changed.city, "Kathmandu");
  assert.equal(changed.website, null);
});
test("concurrent submissions create exactly one membership and one organization", async () => {
  const results = await Promise.allSettled(
    Array.from({ length: 10 }, (_, i) =>
      service.create("racer", { ...input, name: "Concurrent " + i }),
    ),
  );
  assert.equal(results.filter((r) => r.status === "fulfilled").length, 1);
  for (const r of results)
    if (r.status === "rejected")
      assert.ok(r.reason instanceof ConflictException);
  const rows = await db
    .select()
    .from(organizations)
    .where(like(organizations.name, "Concurrent %"));
  assert.equal(rows.length, 1);
  assert.equal((await service.current("racer")).id, rows[0].id);
});
test("membership write failure rolls back the organization insert", async () => {
  await db.$client.query(
    "alter table members add constraint test_failure check (identity <> 'fail')",
  );
  await assert.rejects(
    service.create("fail", { ...input, name: "Rollback" }),
    /insert into "members"/,
  );
  assert.deepEqual(
    await db
      .select()
      .from(organizations)
      .where(eq(organizations.name, "Rollback")),
    [],
  );
});
test("only owner edits own profile, legacy members keep management access", async () => {
  const org = await service.create("first", { ...input, name: "First" });
  const other = await service.create("second", { ...input, name: "Second" });
  await db.insert(members).values([
    { identity: "admin", org: org.id, role: "ADMIN" },
    { identity: "staff", org: org.id },
  ]);
  await assert.rejects(service.current("buyer"), ForbiddenException);
  for (const id of ["admin", "staff", "buyer"])
    await assert.rejects(
      service.update(id, { city: "Paris" }),
      ForbiddenException,
    );
  assert.deepEqual(await session.venues("staff"), []);
  assert.equal((await session.session("staff")).membership?.role, "STAFF");
  await service.update("first", { name: "Renamed" });
  assert.deepEqual(await service.current("second"), other);
});
test("demo cannot create or update organizations", async () => {
  config.demo = true;
  try {
    await assert.rejects(service.create("visitor", input), ForbiddenException);
    await assert.rejects(
      service.update("host", { name: "Rename" }),
      ForbiddenException,
    );
  } finally {
    config.demo = false;
  }
});
