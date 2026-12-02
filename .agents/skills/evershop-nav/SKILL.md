---
name: evershop-nav
description: Navigation map for the SIA-evershop workspace (Vertex Commerce on EverShop 2.1.3). Use whenever you need to find where something lives — which folder serves a URL, which module owns a feature, where an admin menu item, API endpoint, GraphQL type, migration, or React component is defined — or before adding a new page, endpoint, or module. Triggers on "where is", "which file", "find the page for", "what handles /admin/...", "add a route", "add a menu item".
---

# EverShop navigation

All paths below are relative to the workspace root `SIA-evershop/`. Code lives under `evershop-dev/`; abbreviations used here:

- `SRC` = `evershop-dev/packages/evershop/src`
- `MOD` = `SRC/modules`

## Step 1 — URL → folder (fastest lookup)

Run the route finder instead of grepping. It scans every `route.json` and prints method, full URL, scope, route ID and folder:

```bash
node .Codex/skills/evershop-nav/scripts/routes.mjs            # all 245+ routes
node .Codex/skills/evershop-nav/scripts/routes.mjs product    # filter by URL, module, scope or route ID
node .Codex/skills/evershop-nav/scripts/routes.mjs api/orders     # omit the leading "/": Git Bash rewrites "/api/..." into a Windows path
```

URL prefixes are added by the router, not written in `route.json`:

| Folder | `route.json` path | Real URL |
|---|---|---|
| `MOD/<m>/pages/admin/<routeId>/` | `/products` | `/admin/products` |
| `MOD/<m>/pages/frontStore/<routeId>/` | `/product/:uuid` | `/product/:uuid` |
| `MOD/<m>/api/<routeId>/` | `/products` | `/api/products` |

## Step 2 — feature → module

| Feature (admin menu / storefront) | Module |
|---|---|
| Products, categories, collections, attributes, product page, search | `catalog` |
| Cart, checkout, shipping zones/methods | `checkout` |
| Orders, shipments, order status, returns-related admin | `oms` |
| Customers, login/register, account pages, customer groups | `customer` |
| Coupons | `promotion` |
| Tax classes and rates | `tax` |
| CMS pages, widgets, file browser | `cms` |
| Drag-and-drop storefront editor (`/admin/page-builder`) | `pageBuilder` |
| Blog posts | `blog` |
| Admin users, admin login, tokens | `auth` |
| Store / payment / shipping settings screens | `setting` (+ each payment module) |
| Stripe / PayPal / Cash on Delivery | `stripe` / `paypal` / `cod` |
| Dashboard, layout shell, shared admin + storefront chrome | `base` |
| GraphQL endpoint and schema build | `graphql` |
| **Chart of accounts, journal entries (team-built)** | **`accounting`** |

Not in the table? `grep -rli "<keyword>" evershop-dev/packages/evershop/src/modules --include=route.json --include=*.graphql` and pick the module with the most hits.

## Step 3 — what's inside a module

```
MOD/<module>/
  bootstrap.ts           register hooks, processors, widgets, jobs, menu config (runs once at startup)
  api/<routeId>/         REST endpoint: route.json + payloadSchema.json + ordered middleware files
  pages/admin/<routeId>/       admin page: route.json + index.ts (data) + *.tsx (UI parts)
  pages/admin/all/             runs on EVERY admin page — admin sidebar menu groups live here
  pages/frontStore/<routeId>/  storefront page
  pages/frontStore/all/        runs on EVERY storefront page (header, footer bits)
  pages/admin/a+b/             shared by routes a and b (e.g. productEdit+productNew)
  graphql/types/<Type>/  <Type>.graphql + <Type>.resolvers.ts (.admin.* = admin-only schema)
  services/              business logic called by api/ and graphql/ (create/update/delete)
  migration/Version-X.Y.Z.ts   DB schema changes, run in version order
  subscribers/<event>/   event handlers (e.g. order_placed)
  components/            module-private React components
  tests/                 jest unit tests
```

Middleware file names encode order as `[runsAfter]name[runsBefore].ts`, e.g. `[context]bodyParser[auth].ts` runs after `context` and before `auth`. The handler that sends the response is usually `finish[apiResponse].ts`.

## Step 4 — shared code outside modules

| Need | Path |
|---|---|
| Shared admin UI (grids, uploaders, selectors, menu items) | `SRC/components/admin/` |
| Shared storefront UI | `SRC/components/frontStore/` |
| Form, Area, Image, Link, Editor, page-builder helpers | `SRC/components/common/` |
| Query builder, DB pool | `SRC/lib/postgres/` and `evershop-dev/packages/postgres-query-builder/` |
| Router, URL building (`buildUrl`) | `SRC/lib/router/` |
| Events, cron, mail, widgets, registry/hooks | `SRC/lib/event`, `lib/cronjob`, `lib/mail`, `lib/widget`, `lib/util` |
| CLI commands (dev, build, install, seed, user:create) | `SRC/bin/` |
| Translations (CSV per language) | `evershop-dev/translations/<lang>/` |
| DB connection settings | `evershop-dev/.env` (never print its values) |
| Compiled output — **do not edit** | `evershop-dev/packages/evershop/dist/`, `evershop-dev/.evershop/` |

## Common lookups

- **Admin sidebar item** → `MOD/<m>/pages/admin/all/*MenuGroup.tsx` (e.g. `accounting/pages/admin/all/AccountingMenuGroup.tsx`).
- **Data a page receives** → the page's `*.tsx` exports `export const query = \`...\`` (GraphQL); find the resolver with `grep -rn "<fieldName>" MOD --include=*.resolvers.*`.
- **What an API accepts** → `MOD/<m>/api/<routeId>/payloadSchema.json`.
- **Where a table is created** → `grep -rln "CREATE TABLE.*<table>" MOD --include=Version-*`.
- **Who reacts to an event** → `ls MOD/*/subscribers/<event_name>/`; who emits it → `grep -rn "'<event_name>'" SRC --include=*.ts --include=*.js` (`emit(` calls often span lines).
- **Where a component is placed on a page** → its `export const layout = { areaId, sortOrder }`; find the area with `grep -rn 'id="<areaId>"' SRC`.

## Adding things — copy the nearest sibling

Copy the closest existing folder rather than writing from scratch:

- New admin CRUD screen → copy `accounting/pages/admin/accountingAccount*` (grid / new / edit / shared form) and `accounting/api/*AccountingAccount`.
- New table → add `MOD/<m>/migration/Version-<next>.ts`; never edit an already-run migration.
- New module → mirror `accounting/` layout; module folder name = module ID, must be unique.

After editing anything in `src/`, run `npm run compile` in `evershop-dev/` (the app runs from `dist/`), then `npm run dev`.

For conventions and runtime pitfalls (hooks after bootstrap, 3-arg API handlers, query-builder traps), see `evershop-dev/AGENTS.md`.
