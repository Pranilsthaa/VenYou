# Implementation plan

Deliver the seven phases in [progress.md](progress.md) in order, testing the cross-cutting organizer, buyer and door staff journey before broadening each module. The checklist is the source of truth.
Local backend checkpoint passed. Hosted setup remains open.
Browser journey passed on local PostgreSQL. See progress.md for partial phases.
General admission, image covers and QR decoding passed local verification.
Local release checkpoint passed. The next priorities are hosted persistence, verified authentication and production hardening. See HANDOFF.md.

## Independent applications

Keep Next.js under front and NestJS under backend. Install, build and validate each from its own folder. Keep migrations and database tests with NestJS and browser tests with Next.js. Verify both services together through the frontend proxy.
Both standalone builds, both browser journeys and the local development proxy passed verification.

## Architecture milestone

Completed the [layer and feature split](architecture.md#code-boundaries) and switched both frontend scripts to Turbopack. Node 24 lint, typecheck, builds, seven database tests and both browser journeys passed locally. See [progress](progress.md#architecture-and-turbopack-checkpoint) for the verification scope.

## NestJS feature modules

Replaced the intermediate Workspace and Store wrappers with BookingModule, OrganizerModule and WorkspaceModule. DatabaseModule provides one local database. The Nest CLI builds the production entry point, and CI runs the compiled API. Both browser journeys and seven service tests passed with local data. See [architecture](architecture.md#code-boundaries) for the request flow.

Next, verify hosted sessions and implement pooled PostgreSQL access. Repeat competing reservations across independent connections before enabling hosted sales. Keep the existing HTTP routes stable.

## Next.js page routing

All twelve screens now use [App Router pages](architecture.md#frontend-routes). Verified checkout recovery through reload and browser history against production builds. The editor loads its canvas dependency on demand.

Before deployment, verify hosted session restoration on direct entry and measure the event list with a large catalog.

## Drizzle ORM milestone

DrizzleModule now manages the local connection. The typed schema and journal cover the original migrations. Verified fresh setup, adoption of legacy data, repeat seeding, database tests and both production browser journeys. See the [database workflow](README.md#drizzle-workflow).

Next, validate the schema against the intended hosted database and verify booking and payment transactions using independent PostgreSQL connections.

### Local migration commands

Verified that Drizzle Kit and the npm migration script share the PGlite journal on a disposable database. Hosted PostgreSQL remains unverified.

## PostgreSQL provider switch

Completed the Neon schema migration and verified pooled reads. DATABASE_URL selects Neon or local PostgreSQL. Supabase remains the identity provider. Verified concurrent holds, general admission capacity and payment retries against local PostgreSQL. Next verify hosted member access and repeat concurrency checks on a disposable branch.

## Frontend routing and API client

Adopted a shared Axios client, feature APIs and one TanStack Query workspace subscription. Kept the existing NestJS contract and all twelve routes. Verified both production builds, seven local database tests, both Chromium journeys and signed-out direct entry. See [client data flow](architecture.md#client-data-flow).

Next, verify session renewal, account switching and sign-out with hosted identities. Add a public catalog response in NestJS before server-rendering discovery.

## Feature reads and Supabase forms

Replaced the full workspace read with [feature endpoints](architecture.md#http-contract) and targeted invalidation. Added sign-in and registration routes. Verified the Node 24 builds, seven PostgreSQL tests, two browser journeys, per-page request counts and local authentication UI states. See the [verification scope](progress.md#feature-reads-and-account-screens).

Next, check hosted confirmation and session handling, including a new buyer with no membership and a provisioned organizer. Review pagination with representative data and plan visitor-safe public discovery. The removed state endpoint requires coordinated deployment of both projects.

## Organizer onboarding

Implemented buyer onboarding at /onboarding/organizer, transactional owner creation, current profile reads and owner updates. Membership refresh drives navigation, route protection and the empty organizer dashboard. Local verification covers the production apps and a loopback Supabase fixture. See [progress](progress.md) and [handoff](HANDOFF.md) for hosted follow-up.

## Workspace usability

Completed the organizer list, buyer gallery, mobile navigation, onboarding guidance and responsive seat picker. Verified both production builds, 13 backend tests and four browser journeys. See [progress](progress.md#workspace-usability). Follow up with physical-device and screen reader checks.

## Tailwind CSS v4

Completed the frontend styling migration and extracted reusable UI components. See [design conventions](architecture.md#design) and [verification results](progress.md#tailwind-css-v4). Follow up with touch, screen reader and print checks on physical hardware.

## Public landing page

Shipped the shared landing view at `/` for signed-out visitors and `/welcome` for all visitors. Verified navigation and parallax locally, including reduced motion, and reran both application builds and all existing tests. See the [landing checkpoint](progress.md#public-landing-page). Public event listings remain a separate task requiring a visitor-safe NestJS read.

## Landing page Tailwind migration

Moved the landing layout and controls to Tailwind, leaving the parallax effects in a hero-specific module. Verified the production screens against four baseline captures and reran all existing suites. See [progress](progress.md#landing-page-tailwind-migration) for scope and remaining device checks.

## Account form redesign

Completed the shared Tailwind sign-in and registration layout, responsive concert artwork and field-level feedback. Verified both production builds and all existing suites. See [account form verification](progress.md#account-form-redesign) for the scope and remaining checks.

## VenYou branding

Applied the supplied identity, refreshed the previews and retained existing data identifiers. Both production builds and all local tests passed. See [verification scope](progress.md#venyou-branding). Hosted authentication and physical-device checks remain open.

## VenYou palette

Applied the five-color theme and regenerated desktop and mobile previews. Both builds and all local tests passed. See [palette verification](progress.md#venyou-palette) for color choices and coverage. Physical-device and screen reader checks remain open.

## Three.js concert preview

Connected a demo ticket scanner to the stage in one lazy-loaded Three.js scene. Verified the main interactions, pause and still previews in Chromium. See [verification scope](progress.md#interactive-concert-preview). Check frame rate and touch behavior on physical phones before release.
