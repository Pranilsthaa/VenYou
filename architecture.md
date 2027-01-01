# Architecture

Next.js App Router proxies same-origin requests to a NestJS modular monolith. Server-side membership checks scope writes. PostgreSQL transactions own ticket allocation and check-in. Use local PostgreSQL or pooled Neon PostgreSQL through DATABASE_URL. NestJS verifies Supabase tokens. Hosted object storage remains outstanding. Keep credentials outside source control.

## Code boundaries

The two npm projects build independently. The HTTP contract below connects them.

| Location | Responsibility |
|---|---|
| `backend/src/main.ts` and `app.module.ts` | Bootstrap Nest, apply the API prefix and register feature modules, the guard, validation pipe and refresh interceptor |
| `backend/src/auth` | Identify buyers and staff on every protected request. Only health and JPEG reads are public |
| `backend/src/booking` | Reserve inventory, calculate discounted prices, release holds and issue tickets |
| `backend/src/organization` | Create a profile with its owner, read the current profile and authorize owner edits |
| `backend/src/organizer` | Check membership, save venues, publish events, manage promotions and expenses, and admit guests |
| `backend/src/workspace` | Read scoped workspace state, summarize sales, serve covers and report database readiness |
| `backend/src/database` | Define the Drizzle schema, initialize the PostgreSQL pool, apply migrations and seed the local demo |
| `front/app` | Define App Router pages, typed route parameters, metadata and recovery UI. The workspace layout mounts the shell and query provider |
| `front/features` | Own each workflow's forms, local state and typed API calls in the feature's `api.ts` |
| `front/shared/api` | Configure the browser Axios instance, Supabase session access and error handling |
| `front/shared` | Share workspace data, mutation policy, client models, formatting and media helpers |

Each Nest feature keeps its controller, service and request schemas together. Controllers handle HTTP and delegate to services. The global StandardSchemaValidationPipe checks the Zod schemas declared on request bodies. AppModule registers DrizzleModule once. Each service receives the typed PostgreSQL database through `@InjectDrizzle()`. Nest closes the client at shutdown. Feature services use the Drizzle query builder and transactions directly. PostgreSQL expressions handle time, UUIDs and inventory aggregates.

The application, seed command and database tests use the same [Drizzle schema](backend/src/database/schema.ts). The migration command and tests share the migration runner. Drizzle Kit reads `backend/drizzle.config.ts` and writes SQL and snapshots to `backend/database/drizzle`. See the [migration workflow](README.md#drizzle-workflow).

For checkout, follow `front/features/booking/Checkout.tsx` through `reserveSeats` in [booking/api.ts](front/features/booking/api.ts) to `BookingController.hold` and `BookingService.hold`. The service locks the event, calculates the group price and assigns all seats in one transaction.

## Client data flow

The [Axios instance](front/shared/api/apiInstance.ts) sends requests through the same-origin `/api` proxy with a 15-second timeout. It reads the current Supabase token on each request. The browser supplies the local demo cookie automatically. HTTP errors carry a status so the UI can distinguish an expired session from a failed connection.

The [workspace provider](front/app/(workspace)/WorkspaceProvider.tsx) owns one in-memory TanStack Query client. A small `GET /api/session` request establishes the demo buyer cookie and returns the verified buyer ID, email, demo flag and optional membership. Individual screens call their feature hooks. The cache key includes the resource and URL so organizer listings and discovery stay separate. On protected pages, a 401 navigates to sign-in with the original path and query. At `/`, a missing session keeps the public landing page visible. Signing out or switching accounts leaves the current workspace and its cache.

[Query policies](front/shared/queries.tsx) allow one retry after network and server errors. Only checkout and My tickets poll every 15 seconds while visible because seat holds can expire without a write. Other reads stay fresh for 30 seconds unless invalidated. [Socket.IO](front/shared/useLiveState.ts) receives cache topics and refreshes active queries after reconnect. For example, a seat hold invalidates event details and buyer tickets. Saving a promotion invalidates finance. Notifications contain no records or identifiers.

Use `useWorkspaceMutation` for feature writes. It refreshes affected reads even after a conflict or lost response. Writes run once and never queue for replay on reconnect. Keep form feedback and navigation in the feature.

## Frontend routes

The URL selects the page. Workspace pages live in `front/app/(workspace)`. The separate `front/app/(auth)` layout serves password forms without fetching workspace data. Parenthesized route groups organize directories without adding URL segments. TypeScript checks links using Next.js typed routes.

| Group | URLs |
|---|---|
| Public landing | `/welcome`, `/` when signed out |
| Authentication | `/login`, `/register` |
| Organizer | `/`, `/events`, `/events/new`, `/venues`, `/venues/new`, `/venues/[id]/edit`, `/finance`, `/attendees`, `/check-in` |
| Buyer onboarding | `/onboarding/organizer` |
| Box office | `/discover`, `/discover/[id]`, `/tickets` |

The static `/welcome` page renders without the workspace provider. The same public content is prerendered at `/` until the browser resolves the session. Members then see Overview and other authenticated buyers go to Discover. The session observer checks for a cached 401 when navigating from the public home page to a protected route.

Next.js prerenders workspace shells and renders the two ID routes and both authentication pages on demand. The browser loads private data after hydration. NestJS enforces authorization on every protected request. The organizer layout sends nonmembers to discovery. Malformed IDs are rejected on the server. Unknown records return API 404 and display the route’s missing-page UI. The initial page response can still be HTTP 200. Overview, Events and Discover use `q` for search and `when` for upcoming or past events. Attendees uses `event` for the event title filter.

For public discovery, add a visitor-safe catalog endpoint in NestJS before server-rendering listings and event metadata. Keep private bookings, finance and live seat changes out of shared caches.

The API returns the current buyer's unpaid, unexpired holds with their seat labels. Checkout looks up the active hold for the event in the URL. Reloading preserves the server expiry. My tickets links back to unfinished purchases. No order IDs or credentials are placed in the URL.

## Current data model

```mermaid
erDiagram
 organizations ||--o{ members : authorizes
 organizations ||--o{ venues : manages
 venues ||--o{ events : snapshots
 events ||--o| covers : displays
 events ||--o{ promotions : discounts
 events ||--o{ expenses : costs
 events ||--o{ seats : allocates
 events ||--o{ orders : receives
 orders o|--o{ seats : reserves
```

The event snapshot and seat rows are created together. A version predicate prevents lost venue updates. The hold transaction locks the event and assigns either every requested seat or none. General admission allocates available inventory internally. Only unpaid expired inventory can be reclaimed. A paid order produces a unique QR identifier per seat. A conditional update scopes scans to the event organization and rejects repeated admission. Money uses integer paisa. Sales reports count each order once.

## HTTP contract

All routes below use /api. POST and PATCH bodies are JSON. The local API sets a buyer cookie. In hosted mode send a Supabase bearer token. The API derives staff membership from the identity. Protected responses use `Cache-Control: private, no-store`. Payment, release and scan actions return HTTP 200. Creation requests return 201. Missing covers return 404. Conflicts return 409. Socket.IO on /api/live emits refresh after successful mutations and carries no ticket data.

| Method and path | Input or output |
|---|---|
| GET health | Database readiness |
| GET session | userId, email, demo, org name and nullable membership with id, name and role |
| POST organizations | Name, type, contactEmail, phone and city. Optional description, logo, address and website. Creates the profile and owner and returns the profile |
| GET organizations/current | Member profile for the authenticated organization. Returns 403 to nonmembers |
| PATCH organizations/current | Owner-only partial profile edit with the same fields. Cannot change identity, organization ID or role |
| GET events | Published summaries including capacity and sold count. `?mine=1` requires membership and limits results to that organization |
| GET events/:id | One layout, unavailable labels and the buyer’s first active hold for the event |
| GET tickets | The buyer’s tickets with event details and resumable holds |
| GET venues | Member organization’s venue summaries |
| GET venues/:id | One member venue with version and full layout |
| GET attendees | Paid seat and check-in records for the member organization |
| GET overview | Organization sales, sold seat count and check-in count |
| GET finance | Organization totals, per-event totals, expenses and promotions |
| GET cover/:id | JPEG for one event |
| POST venue | name, city, layout of x, y, label objects. Supply id and version for updates |
| POST publish | title, venue, starts as UTC ISO timestamp, price, optional general and JPEG base64 cover. Returns the event ID |
| POST hold | Event id, labels or general admission quantity, optional promo. Returns order id, total and expires |
| POST release | Unpaid order id |
| POST pay | Order id and email. Returns seat labels and ticket codes |
| POST scan | Ticket code. Returns title and label |
| POST expense | event, description, amount |
| POST promo | event, code, discount percentage |

The finance response includes `orders`, `sales`, `costs`, `net` and a sparse `byEvent` map keyed by event ID. Missing entries represent zero activity. Amounts are integer paisa. PostgreSQL groups paid orders by event before the service combines them with expenses.

## Organizer onboarding

The guard verifies the Supabase token before Nest validates the strict Zod body. Email from the verified claims prefills the contact field. A contact email never identifies an owner. Anonymous Supabase identities cannot enter the workspace. The demo bypass is restricted to local databases and rejects profile creation and edits.

Migration 0001 keeps existing organization fields compatible by making new fields nullable. The browser compresses a logo using the existing JPEG utility and the API stores its bytes in PostgreSQL. Session reads omit this payload. A unique expression index compares names after whitespace normalization and lowercasing.

Creation checks membership and inserts the profile and OWNER in one transaction. The identity primary key arbitrates competing requests. The insert may only update a legacy row whose organization is null. A losing transaction rolls back the new profile and returns 409. OWNER, ADMIN and STAFF retain organizer operations. Only OWNER can edit the organization profile. To support several organizations later, use a composite identity and organization key, scope query keys by the selected organization and check membership on every request before resolving its resources.

The workspace provider handles authentication and safe sign-in redirects. The onboarding client saves a versioned tab draft scoped to the buyer ID. The mutation checks a fresh session before writing and reconciles it again after success, conflict or an ambiguous network failure. It never retries a write automatically. The cached membership drives the sidebar and redirects members to the dashboard. Sign-out removes the draft and leaves the workspace, and account changes reload the session and query cache.

## Design

[Brand](front/shared/Brand.tsx) renders the VenYou wordmark with the orange Y pin. Use the default Night and Brand Orange variant on light surfaces and `inverse` on dark ones. The [app icon](front/app/icon.svg) uses the inverted pin for small sizes. The concert screens embed that mark directly in their SVG artwork.

Tailwind CSS v4 runs through `@tailwindcss/turbopack` in [next.config.mjs](front/next.config.mjs). [style.css](front/app/style.css) imports Tailwind, scans `app`, `features` and `shared`, and defines the theme, base controls and print rules. Inter Variable is served locally. Use semantic utilities such as `bg-surface`, `text-ink`, `text-muted` and `border-line` so changes work in both themes.

[Shared UI](front/shared/ui.tsx) provides buttons, page headings, empty states and metric groups. Navigation links use the same button styles when appropriate. Keep complete utility names in source so Tailwind can discover them. The seat map retains dedicated CSS for positioning. Dynamic coordinates and zoom use inline styles.

Night (`#1B1530`) and Cream (`#FFF7EC`) provide dark and light surfaces and contrasting text. Dusk Purple (`#5B3A8C`) anchors secondary surfaces and metric panels. Brand Orange (`#FF8A50`) highlights actions, active navigation and links on dark surfaces. Primary buttons use Night text. Links on Cream use a darker orange mixed with Night for readability. Peach (`#FFC9A3`) highlights italic headlines, icons and hover states. Keep validation and success feedback distinct from brand actions.

The workspace uses the system color preference until the user picks a theme. The desktop sidebar collapses to icons. At 760px, bottom navigation keeps frequent tasks visible and groups the remaining organizer links under More.

Overview and Events show comparable rows. Discover uses cover art or generated SVG prints. The Konva editor and seat picker share a 600 by 400 coordinate space with a 20-pixel margin. `useSeatMap` adjusts the display scale without changing saved coordinates. The alternative list uses the same selected labels and availability as the map. Dates use Nepal time.

[Landing.tsx](front/features/landing/Landing.tsx) uses Tailwind for navigation, typography, actions, illustrations, feature sections, FAQ and footer. The shared theme defines the editorial font and the five brand colors. [Hero.tsx](front/features/landing/Hero.tsx) uses utilities for sizing and responsive placement. [hero.module.css](front/features/landing/hero.module.css) isolates the gradient, grain, layer artwork, parallax and reduced-motion rules.

Sign-in and registration share a full-width dark theme scoped to the auth layout. Tailwind gradients and masks blend the concert stage in `front/public/live-show.svg` and the landing page’s audience layer into the form background. At widths up to 900 pixels the artwork moves above the form. Both routes use the same field component, accessible validation messages and password visibility controls.

The landing hero combines six independently translated layers. The artwork lives in `front/public/landing`. A single animation frame callback updates CSS variables for mouse and scroll movement. Touch scrolling stays native and reduced-motion mode disables the transforms.

## Interactive concert preview

[Showcase](front/features/landing/show/Showcase.tsx) owns the gate, scan and stage states. It loads [Venue](front/features/landing/show/Venue.tsx) only when the preview enters the viewport and WebGL 2 is available. One React Three Fiber canvas renders the entrance and stage. Drei loads the local GLBs and provides lights' guide wires, rounded scanner parts and particles. Maath smooths the camera movement. The fictional QR payload never reaches the booking or admission API.

[People](front/features/landing/show/People.tsx) clones each skeleton so the performers and audience can move independently. The singer also uses a mouth morph. Confetti shares one instanced mesh. Pausing or leaving the viewport switches the renderer to on-demand updates. Reduced motion starts paused. Static WebP views cover loading, unsupported browsers and rendering failures. See [model sources and license](front/public/show/credits.txt).
