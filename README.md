# VenYou

**Every venue starts with You.**

A local event workspace and ticket office for Nepal. See [progress](progress.md), [architecture](architecture.md) and [remaining work](HANDOFF.md).

![VenYou landing page](front/screens/landing.webp)

[Mobile preview](front/screens/landing-mobile.webp) · [Organizer overview](front/screens/dashboard.png) · [Sign-in preview](front/screens/sign-in.webp) · [Mobile registration](front/screens/register-mobile.webp)

Open [the landing page](http://127.0.0.1:3000/welcome) to preview the interactive hero with only the frontend running. At `/`, signed-out visitors see the landing page, buyers go to Discover and organizers see Overview. The demo signs visitors in as organizers. Both booking and organizer setup require an account.

## From gate to stage

Open [the interactive concert](http://127.0.0.1:3000/welcome#how) with the frontend running. Click the sample ticket, the scanner or **Scan demo ticket**. The camera travels through the entrance to the stage. Choose **Lights** to cycle through three lighting presets, **Cheer** to launch confetti, or **Entrance** to go back. The preview is silent and uses no account, camera or real admission data.

The pause control stops movement. Reduced-motion users start paused and can switch scenes immediately. Without WebGL 2, visitors can switch between still previews.

[Entrance](front/screens/entrance.webp) · [Concert](front/screens/concert.webp) · [Mobile stage](front/screens/concert-mobile.webp) · [Model credits](front/public/show/credits.txt)

## Run locally

Use Node 24 and PostgreSQL. NestJS and Drizzle read `backend/.env` automatically. Shell variables take precedence. Keep `DATABASE_URL` exclusively in the backend.

- For Neon, set `DATABASE_URL` to the pooled URI from the Neon Connect panel. The app uses the pooler and migrations derive the direct Neon hostname. Set `VENUE_DEMO=0`, run `npm run db:migrate` in backend and use `npm run dev` instead of the demo commands. Configure Supabase Auth as described below.
- For local development, start PostgreSQL and create databases with `createdb venueos` and `createdb venueos_test` once. Set `DATABASE_URL=postgresql://localhost:5432/venueos` and `TEST_DATABASE_URL=postgresql://localhost:5432/venueos_test` in `backend/.env`. Adjust credentials and port for your installation.
- To switch databases, edit only `DATABASE_URL`, run `npm run db:migrate` and restart NestJS. Migrations apply schema changes. Existing records stay in the original database.

Each folder is an independent npm project with its own dependencies and lockfile. From the repository root, use two terminals.

**Terminal 1 — NestJS API**

```sh
cd backend
npm ci
npm run db:seed
npm run demo
```

The backend uses the Nest CLI. `npm run demo` starts watch mode with local organizer access. `npm run start:dev` starts watch mode using the configured identity settings. `npm run build` compiles the API and `npm run start:prod` runs the compiled server. See the [feature map](architecture.md#code-boundaries) for the project layout.

**Terminal 2 — Next.js frontend**

```sh
cd front
npm ci
npm run dev
```

Next.js uses Turbopack for development and production builds. Both scripts compile [Tailwind CSS v4](architecture.md#design) automatically. It serves port 3000 and proxies /api to NestJS on port 4000. Wait for GET /api/health to return {"ready":true}. The demo starts both on loopback. The demo requires local PostgreSQL. The seed command migrates and adds two organizations and six venues. Startup checks the schema without changing data.

**Keep demo mode private.** Each visitor gets organizer permissions in Valley Collective. Simulated payments move no money. Use fictional addresses. A local HTTP-only cookie identifies a buyer and their tickets for 30 days. Clearing the cookie loses access.

1. Open Venues, generate a grid, adjust seats and save. Publish an event using the saved venue. Dates use Nepal time and prices use NPR.
2. Open Finance & promotions from the sidebar to record costs and create discounts. On mobile, open More first.
3. Use Discover to reserve seats or general admission. For assigned seats, you can zoom in or switch to Seat list. Confirm the discounted total and simulate payment within ten minutes.
4. Open My tickets and print a pass. Check-in accepts a QR photo or the copied ticket code. Only the organizer for that event can admit a guest.

Each workspace screen has a [direct URL](architecture.md#frontend-routes). Open `/discover` to browse events or use `/discover?q=Afterglow&when=upcoming` for a filtered view. Press Ctrl+K or ⌘K to focus event search. Visit `/tickets` to resume a hold before it expires. Use the same browser profile or signed-in account.

The Next.js shell loads session details first. Each screen requests its own data through the [feature endpoints](architecture.md#http-contract). [Client data flow](architecture.md#client-data-flow) describes the shared Axios client, feature APIs and TanStack Query refresh policy.

## Drizzle workflow

Run these commands in `backend` with Node 24. NestJS uses Drizzle ORM with node-postgres. The schema lives in [schema.ts](backend/src/database/schema.ts). Run migrations before starting the API.

| Command | Purpose |
|---|---|
| `npm run db:generate -- --name add_feature` | Generate a migration after editing the schema |
| `npm run db:check` | Check Drizzle migration history for conflicts |
| `npm run db:migrate` | Apply pending migrations to the configured database |
| `npx drizzle-kit migrate` | Apply the same migrations directly with Drizzle Kit |
| `npm run db:seed` | Apply migrations and add missing demo records |

Review generated SQL for additive changes before applying it. Keep the SQL and metadata in `backend/database/drizzle` together. Demo mode and seeding require a loopback database URL.

The first Drizzle migration incorporates the original idempotent migrations 001–003. Existing local databases can adopt it without a reset. The original SQL files remain as history. New migrations belong in the Drizzle journal.

## Verification and deployment

Run `npm run lint`, `npm run typecheck` and `npm run build` in each folder. Run `npm test` in backend for the database suite. Stop development servers before testing production builds. Run the following from the repository root in three separate terminals.

```sh
# Terminal 1, with DATABASE_URL set to a disposable local database
npm --prefix backend run db:seed
VENUE_DEMO=1 npm --prefix backend run start:prod
# Terminal 2
npm --prefix front start
# Terminal 3, once /api/health responds
CHROMIUM_PATH=/usr/bin/chromium npm --prefix front run test:e2e
```

If system Chromium is unavailable, run npx playwright install chromium from front and omit CHROMIUM_PATH. Use a fresh disposable database for each Playwright run. The finance journey expects a single matching promotion and expense across events. The database suite creates and removes its own schema in the local TEST_DATABASE_URL database. Screenshots appear in front/test-results.

## Authentication and configuration

Set `VENUE_DEMO=0` for hosted authentication. Configure `SUPABASE_URL` and `SUPABASE_PUBLISHABLE_KEY` in `backend/.env` and the matching `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` in `front/.env.local` before building. Start the two projects separately with `npm run dev`.

- Open [Sign in](http://127.0.0.1:3000/login) or [Create account](http://127.0.0.1:3000/register). The browser sends passwords directly to Supabase. The local demo bypasses authentication.
- Enable email sign-up and add `http://127.0.0.1:3000/login` and the matching deployed URL to [Supabase’s redirect allow list](https://supabase.com/docs/guides/auth/redirect-urls). When confirmation is required, open the email link in the original browser. Otherwise registration continues with the new session.
- New accounts have buyer access. NestJS verifies Supabase claims and looks up `members.identity` by Supabase user ID for organizer access. Registration grants no staff role.

## Become an organizer

Sign up, confirm your email when prompted and sign in. A new account opens Discover as a buyer. Select **Become an organizer** in the sidebar or on Discover to open `/onboarding/organizer`. Enter a name and type, contact details and city. The logo, description, street address and website are optional. Review the details and select **Create organization**.

The owner dashboard opens on the same account. Create a venue before publishing your first event. Discover and My tickets remain available. Members can belong to one organization. The local demo already represents an organizer and cannot create organizations.

Drafts persist in this tab for the current user. Signing out or finishing setup clears the draft. A failed submission checks membership before any new attempt. A second organization cannot be created by resubmitting.

### Migration and testing

Before upgrading an existing database, check for names that will collide under the new unique index. Resolve any duplicates with their owners first. The migration does not rename, merge or delete existing records.

```sql
SELECT lower(btrim(regexp_replace(name, '[[:space:]]+', ' ', 'g'))) AS normalized,
       array_agg(id) AS ids
FROM organizations GROUP BY 1 HAVING count(*) > 1;
```

Apply migration 0001 with `npm run db:migrate` in backend before starting the new API. Existing members retain organizer access with the STAFF role. Confirm legacy ownership separately before granting OWNER.

The [verification workflow](.github/workflows/verify.yml) runs onboarding against a disposable PostgreSQL instance and a local Supabase protocol fixture. For that suite only, set both Supabase URLs to `http://127.0.0.1:55437` and both publishable key variables to `local-test` before building and starting the two projects. Run the API with `VENUE_DEMO=0` and run `VENUE_AUTH_TEST=1 npm run test:e2e -- organizer.spec.ts` in front. The test owns the fixture port, simulates email confirmation and uses the normal Nest guard. Run `npm run test:e2e -- booking.spec.ts` separately with the demo API. Never use the fixture settings for hosted builds.

Hosted email delivery, session renewal and hosted storage still need verification.
