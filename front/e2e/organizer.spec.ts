import { test, expect, type Page } from "@playwright/test";
import { createServer } from "node:http";
import { randomUUID } from "node:crypto";

// Loopback-only Supabase protocol fixture. The real SDK verifies test sessions
// against /user. Neither the API nor the browser gets an auth bypass.
const origin = "http://127.0.0.1:55437";
const users = new Map<
  string,
  { id: string; email: string; confirmed: boolean }
>();
const sessions = new Map<string, string>();
const encode = (data: unknown) =>
  Buffer.from(JSON.stringify(data)).toString("base64url");
const auth = createServer(async (req, res) => {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader(
    "Access-Control-Allow-Headers",
    req.headers["access-control-request-headers"] || "*",
  );
  res.setHeader("Access-Control-Allow-Methods", "GET, POST, OPTIONS");
  res.setHeader("Content-Type", "application/json");
  if (req.method === "OPTIONS") {
    res.end();
    return;
  }
  const send = (value: unknown, status = 200) => {
    res.statusCode = status;
    res.end(JSON.stringify(value));
  };
  let raw = "";
  for await (const chunk of req) raw += chunk;
  const path = new URL(req.url!, origin).pathname;
  const email = raw ? JSON.parse(raw).email : "";
  const token = req.headers.authorization?.slice(7) ?? "";
  if (path.endsWith("/signup")) {
    const user = { id: randomUUID(), email, confirmed: false };
    users.set(email, user);
    return send(user);
  }
  if (path.endsWith("/token")) {
    const user = users.get(email);
    if (!user?.confirmed)
      return send(
        { message: "Email not confirmed", code: "email_not_confirmed" },
        400,
      );
    const claims = {
      sub: user.id,
      email,
      aud: "authenticated",
      role: "authenticated",
      iss: origin + "/auth/v1",
      exp: Math.floor(Date.now() / 1000) + 3600,
    };
    const access_token = [
      encode({ alg: "HS256", typ: "JWT" }),
      encode(claims),
      encode(randomUUID()),
    ].join(".");
    sessions.set(access_token, email);
    return send({
      user,
      access_token,
      refresh_token: randomUUID(),
      token_type: "bearer",
      expires_in: 3600,
    });
  }
  if (path.endsWith("/logout")) {
    sessions.delete(token);
    return send({});
  }
  if (path.endsWith("/user") && sessions.has(token))
    return send(users.get(sessions.get(token)!));
  return send({ message: "Session expired" }, 401);
});
const onboarding = "/onboarding/organizer";

async function account(page: Page) {
  const email = randomUUID() + "@example.org";
  const pwd = randomUUID();
  await page.goto("/register");
  await page.getByLabel("Email address").fill(email);
  await page.locator("#password").fill(pwd);
  await page.locator("#confirm").fill(pwd);
  await page.getByRole("button", { name: "Create account" }).click();
  await expect(page.getByText("Check your email")).toBeVisible();
  users.get(email)!.confirmed = true;
  await page.getByText("Back to sign in").click();
  await page.getByLabel("Email address").fill(email);
  await page.locator("#password").fill(pwd);
  await page.getByRole("button", { name: "Sign in" }).click();
  await expect(page).toHaveURL(/\/discover$/);
  return email;
}
test.skip(
  process.env.VENUE_AUTH_TEST !== "1",
  "Requires local auth fixture configuration",
);
test.beforeAll(async () => {
  await new Promise<void>((resolve) =>
    auth.listen(55437, "127.0.0.1", resolve),
  );
});
test.afterAll(() => {
  auth.close();
  auth.closeAllConnections();
});
test("buyer to owner with draft recovery, review, lost response and live navigation", async ({
  page: p,
  request,
}) => {
  const name = "Himal Arts " + Date.now();
  const button = (name: string) => p.getByRole("button", { name, exact: true });
  expect(
    (await request.post("/api/organizations", { data: {} })).status(),
  ).toBe(401);
  await p.goto(onboarding);
  await expect(p).toHaveURL(/login\?next=%2Fonboarding%2Forganizer/);
  const email = await account(p);
  const bearer = Array.from(sessions.entries()).find(
    ([, owner]) => owner === email,
  )![0];
  const headers = { Authorization: "Bearer " + bearer };
  expect(
    (
      await request.patch("/api/organizations/current", {
        headers,
        data: { city: "Lalitpur" },
      })
    ).status(),
  ).toBe(403);
  expect(
    (
      await request.post("/api/organizations", {
        headers,
        data: {
          name,
          type: "Venue operator",
          contactEmail: email,
          phone: "+9779812345678",
          city: "Patan",
          role: "OWNER",
        },
      })
    ).status(),
  ).toBe(400);
  await p.goto("/venues");
  await expect(p).toHaveURL(/\/discover$/);
  await expect(
    p.getByRole("link", { name: "Become an organizer" }),
  ).toHaveCount(2);
  await p.locator("main").getByText("Become an organizer").click();
  await button("Continue").click();
  await expect(p.locator("#name")).toBeFocused();
  await p.getByLabel("Organization name").fill(name);
  await p.getByLabel("Organization type").selectOption("Venue operator");
  await p.locator("#logo").setInputFiles("screens/dashboard.png");
  await expect(button("Remove")).toBeVisible();
  await p.screenshot({ path: "test-results/setup.png", fullPage: true });
  await button("Continue").click();
  await expect(p.getByLabel("Contact email")).toHaveValue(email);
  await p.getByLabel("Phone number").fill("+977 9812345678");
  await p.getByLabel("City").fill("Lalitpur");
  await p.reload();
  await expect(p.getByLabel("City")).toHaveValue("Lalitpur");
  await button("Continue").click();
  await button("Edit Contact").click();
  await p.getByLabel("City").fill("Pokhara");
  await button("Continue").click();
  await expect(p.getByText("Pokhara")).toBeVisible();
  let posts = 0;
  await p.route("**/api/organizations", async (route) => {
    posts++;
    const response = await route.fetch();
    expect(response.status(), await response.text()).toBe(201);
    await route.abort("timedout");
  });
  await button("Create organization").dblclick();
  await expect(p.getByText("Welcome to " + name)).toBeVisible();
  expect(posts).toBe(1);
  const session = await (await request.get("/api/session", { headers })).json();
  expect(session.membership).toMatchObject({ role: "OWNER", name });
  const profile = await (
    await request.get("/api/organizations/current", { headers })
  ).json();
  expect(profile).toMatchObject({
    name,
    phone: "+9779812345678",
    city: "Pokhara",
    contactEmail: email,
  });
  expect(profile.logo).toMatch(/^\/9j/);
  expect(
    (
      await request.patch("/api/organizations/current", {
        headers,
        data: { address: "Lakeside" },
      })
    ).status(),
  ).toBe(200);
  await expect(
    p.getByRole("link", { name: "Create your first venue" }),
  ).toBeVisible();
  await expect(p.getByRole("link", { name: "Create event" })).toBeVisible();
  expect(
    await p.evaluate(() =>
      Object.keys(sessionStorage).filter((k) =>
        k.startsWith("venueos:organization"),
      ),
    ),
  ).toEqual([]);
  await p.goto(onboarding);
  await expect(p).toHaveURL(/\/$/);
  await p.getByRole("link", { name: "My tickets" }).click();
  await expect(p).toHaveURL(/\/tickets$/);
  await p.goBack();
  await expect(p.getByText("Welcome to " + name)).toBeVisible();
  await p.goForward();
  await expect(p).toHaveURL(/\/tickets$/);
});
test("mobile draft, logout, account change and session expiry", async ({
  page: p,
}) => {
  await p.setViewportSize({ width: 320, height: 780 });
  await account(p);
  await p.goto(onboarding);
  await p.getByLabel("Organization name").fill("My unfinished draft");
  await p.getByLabel("Change theme").click();
  expect(
    await p.evaluate(() => document.documentElement.scrollWidth),
  ).toBeLessThanOrEqual(320);
  await p.screenshot({ path: "test-results/mobile-setup.png", fullPage: true });
  await p.getByLabel("Sign out").click();
  await expect(p).toHaveURL(/login/);
  expect(
    await p.evaluate(() =>
      Object.keys(sessionStorage).filter((k) =>
        k.startsWith("venueos:organization"),
      ),
    ),
  ).toEqual([]);
  await account(p);
  await p.goto(onboarding);
  await expect(p.getByLabel("Organization name")).toHaveValue("");
  sessions.clear();
  await p.reload();
  await expect(p).toHaveURL(/login\?next=%2Fonboarding%2Forganizer/);
});
