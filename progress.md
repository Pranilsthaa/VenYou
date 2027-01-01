# VenYou progress

Local demo verified on Node 24. Checked items describe the tested local scope. Open items include partial implementations. See HANDOFF.md for the next steps.

## Phase 1 — Foundation
- [x] Repository structure
- [ ] Infrastructure
- [x] Local database and additive migrations
- [ ] Neon database
- [ ] Authentication
- [x] Organization model
- [x] Design tokens
- [ ] UI component system
- [x] Application shell

## Phase 2 — Core product
- [x] Dashboard
- [x] Event publishing
- [ ] Event editing and cancellation
- [x] Venue creation and editing
- [ ] Venue archiving
- [ ] Real database-backed CRUD operations
- [x] Local JPEG storage
- [ ] Neon Object Storage

## Phase 3 — Venue designer
- [x] Canvas editor
- [x] Seating generation
- [x] Layout persistence
- [x] Layout publishing via event snapshot
- [ ] Version control

## Phase 4 — Ticketing
- [x] Performance inventory
- [ ] Ticket categories
- [x] Reservation engine
- [x] Real-time updates
- [x] Concurrency testing

## Phase 5 — Customer experience
- [x] Public event discovery
- [x] Event details
- [x] Seat selection
- [x] Checkout
- [x] Payment simulation
- [x] Digital tickets

## Phase 6 — Operations
- [x] QR check-in (photo upload and code entry)
- [ ] Booking management
- [x] Attendees
- [x] Promotions (event-specific percentage codes)
- [x] Expense entry and net sales
- [ ] Finance exports and refunds
- [ ] Analytics

## Phase 7 — Quality
- [x] Demo data
- [x] Automated tests
- [ ] Visual refinement
- [ ] Responsive testing
- [ ] Accessibility
- [ ] Performance optimization
- [ ] Documentation
- [ ] CI


## Backend checkpoint

Local migration and seed completed twice. Five isolated tests passed, including 50 competing holds. PGlite serializes transactions. Neon CLI 9.23.0 init timed out twice. Hosted deployment and general admission concurrency remain unverified.

## Web checkpoint

Production build passed. Playwright verified layout generation and persistence after reload, event publication, discovery, checkout, digital ticket, mobile code entry and duplicate rejection. Cards use original SVG art. Local demo only. Remaining items include camera scanning, full CRUD and hosted identity.

## Admission and media checkpoint

Six isolated tests passed. General admission sold 72 of 72 places across twelve competing nine-ticket requests. Chromium verified cover upload, retrieval and QR photo decoding. Covers use local PostgreSQL bytea. Live camera streaming and Neon Object Storage remain open.

## Finance and release checkpoint

Migration 003 adds expenses and promotions. Verified event-scoped discounts, net sales inputs and the discounted order amount. Fixed Socket.IO forwarding and verified live holds and releases between two browsers. Clean npm ci, seed, ESLint, formatting, strict typecheck and production build passed. Seven database tests and two Chromium tests passed. Cloud installation and startup instructions saved as a draft. Publication and hosted integration tests are outstanding.

## Independent application setup

- [x] Replaced npm workspaces and Turbo with separate front and backend projects.
- [x] Installed both lockfiles independently and passed lint and strict type checks.
- [x] Moved SQL and local data under backend. Verified the seed and seven database tests.
- [x] Updated the setup guide and CI commands for the separate projects.
- [x] Built both production bundles. Two Chromium tests passed, including cross-browser seat updates. Verified both dev health endpoints and six events from the persistent database.

## Architecture and Turbopack checkpoint

- [x] Split NestJS HTTP, application, domain and PostgreSQL responsibilities. Existing database tests run through the application service.
- [x] Split the Next.js page into feature components and shared client utilities. Both dev and build use Turbopack.
- [x] Node 24 lint, typecheck and production build passed in both projects. All seven database tests passed.
- [x] Both Playwright journeys passed in development and production with installed Chromium revision 1254 via CHROMIUM_PATH. Verified publishing through QR check-in and live seat holds and releases across browsers.
- [x] Manual production API checks confirmed a two-seat purchase counted once, an empty selection returned 400 and a duplicate promotion returned 409.

All verification used in-memory PGlite. Hosted authentication, independent PostgreSQL connections and persistent hold recovery remain open.

## NestJS feature modules

- [x] Installed the six official NestJS skills under `backend/.agents/skills` and switched the API to Nest CLI development and production builds.
- [x] Grouped controllers, services and schemas by feature. Moved identity checks into a guard and validation into Nest's schema pipe. Added shutdown hooks for live connections and PGlite.
- [x] Verified lint, typecheck and builds in both Node 24 projects. All seven database tests and both Chromium journeys passed. Browser verification used the compiled Nest API, the existing Turbopack development server and Chromium revision 1254.
- [x] Ran migration and seed commands against temporary databases. Checked public health, missing cover (404), missing token (401) and invalid hold (400).

Hosted identity, pooled PostgreSQL concurrency and deployment remain unverified. No existing application data was migrated or reset.

## Next.js page routing

- [x] Installed the Vercel next-performance skill in front. Replaced screen and ID state with twelve typed App Router routes, shared layouts and route-level loading and error handling.
- [x] Restored unexpired holds by buyer and event. Verified checkout after reload, Back and Forward, and resuming from My tickets.
- [x] Verified venue editor direct entry and reload, missing-event UI and release. The production overview loaded 11 scripts without Konva, which loaded on editor navigation.
- [x] Both Node 24 projects passed lint, typecheck and production build. Seven database tests and both production Chromium journeys passed with disposable local data.

Hosted sign-in restoration and performance at production data volumes remain unverified.

## Drizzle ORM

- [x] Mapped all nine tables and their constraints, converted backend queries and seeds to Drizzle, and registered one NestJS Drizzle provider.
- [x] Checked the migration journal and regenerated against the snapshot with no schema changes. Migrated a disposable copy of the legacy schema and ran the seed twice. Six events, 432 seats and the preexisting test expense were preserved with one journal entry.
- [x] Node 24 backend lint, typecheck, build and seven database tests passed. Frontend typecheck, production build and both Chromium journeys passed against the compiled API.
- [x] Verified conflicts for a stale venue version, a duplicate promotion and an attempt to create a promotion for another organization.

Only disposable PGlite databases were used. Hosted PostgreSQL migrations and multi-connection locking remain unverified.

## Local Drizzle Kit migration fix

Configured Drizzle Kit to use the application's PGlite data path. On Node 24, two direct migrations followed by npm run db:migrate kept one journal entry and nine public tables in a disposable database. Backend typecheck, seven tests, build and migration history checks passed. The running API's data directory was left untouched.

## Neon PostgreSQL and Supabase Auth

- Replaced PGlite with node-postgres. The backend loads its own .env. The configured Neon direct and pooled endpoints both reported empty public and drizzle schemas before migration. Applied the baseline via the direct connection and verified all nine tables and one journal entry via the pool. No demo seed or historical data import ran on Neon.
- Node 24 local PostgreSQL 18 checks passed for migration, repeat migration via Drizzle Kit, seeding, seven pooled database tests and two Chromium journeys. Both projects passed typecheck and production builds. NestJS served health and returned 401 for anonymous state access with demo mode disabled.
- Pending work includes authenticated Supabase sign-in with a provisioned membership and hosted concurrency testing. The old local data directory is preserved.

## Frontend routing and API client

- Replaced the string-based request dispatcher with a shared Axios client and typed feature APIs. TanStack Query manages the workspace read, write status and refreshes. Socket.IO still notifies other browsers of changes.
- Kept the twelve App Router paths. Added typed page parameters, context-specific missing pages, URL search and route recovery. Venue drafts keep their starting version when a live update arrives.
- Both Node 24 projects passed lint, typecheck and production builds. Seven database tests passed on disposable PostgreSQL. Both production Playwright journeys passed with Chromium 1254, including checkout recovery, QR check-in and cross-browser holds.
- Checked filtered discovery, malformed and unknown event IDs, a missing venue and direct entry to My tickets with demo mode off. Anonymous state access returned 401 and the browser presented sign-in.
- Reusing the demo database exposed a strict Playwright locator matching `SAVE20` on two events. Both journeys passed again on a fresh disposable database. Scope the finance assertions to their event before reusing seeded instances.
- Still open are hosted Supabase account and session checks, visitor-safe server-rendered discovery and measuring the full workspace response at production data volumes.

## Feature reads and account screens

- Retired `GET /api/state`. Session, events, event detail, tickets, venues, venue detail, attendees, finance and overview have separate NestJS reads and query keys. Socket.IO now sends cache topics. Only event detail and My tickets poll for expiring holds.
- Checked browser network logs. Check-in fetched only session data over 16 seconds. Overview fetched session, overview and one organizer event list plus cover images. On a fresh demo database the six-event list was 1,004 bytes. A request for the other organization's venue returned 404.
- Added `/login` and `/register` with responsive light and dark layouts. Checked desktop and narrow mobile screens down to 320 pixels. With demo mode disabled, opening My tickets returned 401 from the session API and redirected to sign-in with a return path.
- Local browser checks with simulated Supabase responses covered password mismatch, email confirmation instructions, invalid login, returning to My tickets after login and the nonmember redirect. No hosted account was created or email sent.
- Node 24 lint, typecheck and production builds passed in both projects. All seven PostgreSQL tests and both production Chromium journeys passed on disposable local databases. The demo purchase produced NPR 400 gross, NPR 100 costs, NPR 300 net and one scanned ticket.
- Verify hosted registration, actual confirmation delivery, renewal and sign-out with authorized accounts. Measure large catalogs and attendee lists before deciding on pagination. The backend npm lockfile was absent at this checkpoint, so clean backend npm ci remains unverified.

## Organizer onboarding

- [x] Added /onboarding/organizer with a user-scoped tab draft, logo upload, editable review and membership reconciliation after an ambiguous response.
- [x] Added organization creation, current profile reads, owner edits and session membership. Migration 0001 adds profile fields, normalized unique names and roles without assigning ownership to existing staff.
- [x] Restored the missing backend npm lockfile. Clean installs, lint, strict typecheck and production builds passed with Node 24 in both projects.
- [x] Drizzle history check, repeat migration and schema generation passed. All 13 backend tests passed on disposable PostgreSQL 18, including rollback, concurrent ownership, isolation, duplicate names and demo restrictions.
- [x] Four production Chromium journeys passed. Two used the loopback Supabase fixture for registration, simulated confirmation, login, protected routes, draft recovery, lost submission response, mobile logout, account change and expiry. Two used demo mode for booking, QR admission and live seat holds. The demo profile creation request returned 403.
- [ ] Check hosted confirmation delivery and session renewal with authorized accounts. Review normalized name collisions before applying 0001 outside the disposable database.

## Workspace usability

- Updated the organizer overview, event search and date filters, mobile navigation, publishing, finance and admission forms. The first-event prompt now accounts for venues already created. Discover keeps its poster gallery.
- Verified the map and seat list share the same selection. Checked mobile navigation, dark theme persistence, search and date filtering in Chromium. Reviewed organizer setup at 320 pixels and the booking flow at 390 pixels. Updated the README dashboard screenshot.
- Node 24 lint, typecheck and production builds passed in both projects. All 13 backend tests and four existing production Chromium journeys passed against disposable local PostgreSQL and the loopback auth fixture.
- Touch behavior on physical devices, screen reader coverage and hosted authentication remain unverified.

## Tailwind CSS v4

- Migrated the frontend to Tailwind CSS 4.3.5 with the Turbopack loader. Shared controls, page headings, empty states and metrics use centralized theme tokens. The seating coordinates, authentication artwork and print rules retain custom CSS.
- Verified a clean frontend npm install, Node 24 lint, typecheck and production builds for both projects, all 13 PostgreSQL tests and four production Chromium journeys. Authentication checks used the local fixture.
- Compared the dashboard, event list, discovery, finance, venue editor, seat selection, account screens and onboarding across desktop, tablet and mobile viewport sizes. Fixed the event row alignment at 320 pixels and updated the README screenshot.
- Remaining checks include real touch devices, screen readers and physical ticket printing.

## Public landing page

- Added a prerendered landing page for signed-out visitors at `/` and a session-independent preview at `/welcome`. Preserved the organizer overview, buyer redirect and protected workflows.
- Built a Himalayan concert scene with six depth layers, mouse and scroll parallax, and a static reduced-motion mode. Added booking and hosting links, a ticket example, a seating illustration and an accessible FAQ.
- Verified the sign-in return paths for Discover and organizer setup, FAQ expansion, mouse and scroll transforms, and reduced motion in Chromium. Reviewed viewport widths from 320 to 1760 pixels. Saved desktop and mobile previews in `front/screens`.
- Node 24 lint, typecheck and production builds passed for both projects, along with all 13 local PostgreSQL tests and four production browser journeys using demo and loopback authentication. Physical devices and hosted authentication remain unverified.

## Landing page Tailwind migration

- Replaced the 507-line landing stylesheet with Tailwind utilities and a 71-line hero effects module. Kept the six original SVG assets and animation behavior.
- Compared full-page Chromium captures at 320, 390, 768 and 1440 pixels wide. Hero pixels and full-page dimensions matched the original at each size. Minor pixel differences were confined to the tilted seating illustration below the fold. Verified distinct mouse and scroll offsets and no transforms under reduced motion.
- Both Node 24 projects passed lint, typecheck and production builds. All 13 PostgreSQL tests and four Chromium journeys passed with disposable data and local authentication fixtures. Physical devices and hosted sign-in remain unverified.

## Account form redesign

- Unified the illustration and fields at `/login` and `/register` with a continuous dark background, a live performance framed by Himalayan peaks, and responsive Tailwind layouts. The workspace theme is unchanged.
- Added field-specific feedback, first-error focus, visible password requirements and pending indicators. Checked empty submissions, password mismatch, visibility toggling, callback failure and return URLs in Chromium.
- Reviewed desktop, tablet and phone views down to 320 pixels. Both Node 24 projects passed lint, typecheck and production builds. All 13 backend tests and four Chromium journeys passed on disposable PostgreSQL with the local auth fixture and demo API.
- Hosted email delivery, password manager autofill and physical-device checks remain open.

## VenYou branding

- Applied the supplied wordmark, Y pin, tagline and navy/orange palette across the public pages, account screens, navigation, stage artwork and app icon. Updated metadata, documentation, screenshots, package names and the CI display name.
- Kept existing database names, session cookies and browser storage keys so saved themes and in-progress organization drafts remain accessible.
- Verified light and dark workspace screens, mobile layouts down to 320 pixels, browser titles and the served icon. Both Node 24 projects passed lint, typecheck and production builds. All 13 PostgreSQL tests and four Chromium journeys passed with local fixtures.

## VenYou palette

- Applied Night, Dusk Purple, Brand Orange, Peach and Cream to the shared Tailwind theme, landing page, workspace, authentication screens, logos, event posters and seating controls. Updated all five README previews.
- Checked Night text on Brand Orange (7.52:1) and Cream text on Dusk Purple (8.14:1). Small links on light surfaces use a darker orange for contrast.
- Verified both workspace themes and responsive views down to 320 pixels. Node 24 lint, typecheck and production builds passed for both projects, along with 13 backend tests and four Chromium journeys on disposable PostgreSQL with local auth fixtures.

## Interactive concert preview

- Replaced the static ticket illustration with a connected entrance and stage at `/welcome#how`. Added a simulated scan, camera movement, a singer with an animated mouth, dancers, audience, three lighting looks, confetti and replay.
- Verified desktop and phone-width Chromium views, clicking the 3D pass, scanning by button, changing the lighting, cheering, returning to the entrance, reduced motion and still-image navigation with WebGL disabled. Confirmed the GLB files load after the preview enters view.
- A clean frontend npm install passed. Both Node 24 projects passed lint, typecheck and production builds. All 13 backend tests and four existing production browser journeys passed with disposable local data and loopback authentication.
- The preview is silent. Real-device frame rates and touch interaction remain unverified. React Three Fiber logs a Three.js clock deprecation warning in the current combination.
