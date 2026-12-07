# CLAUDE.md

Guidance for Claude Code when working in this repository.

## Project

QuickMeds is a pharmacy / medical store web app: a customer storefront (catalog, cart, prescription upload,
orders) and an admin panel (inventory, orders, prescription review). Orders are home delivery (free) or store pickup; payment is cash only.

Stack: Next.js 16 (App Router), React 19, TypeScript (strict), Tailwind CSS 4, Prisma 6, PostgreSQL, Zod 4,
`jose` + `bcryptjs` for sessions, Vitest.

## Commands

| Command | Purpose |
| --- | --- |
| `npm run dev` | Development server on http://localhost:3000 |
| `npm run build` / `npm start` | Production build and server |
| `npm run typecheck` | Route type generation and `tsc` |
| `npm run lint` | ESLint |
| `npm test` | Vitest |
| `npm run db:migrate` | Create and apply a migration (development) |
| `npm run db:deploy` | Apply existing migrations (production) |
| `npm run db:seed` | Demo categories, products and accounts |
| `npm run db:studio` | Browse the database |

Before calling a change done, run `typecheck`, `lint` and `test`.

On Windows, run `npm test` from a path with an uppercase drive letter (`D:\...`). With `d:\...`, Vitest fails
with "Cannot read properties of undefined (reading 'config')".

## Setup

This machine uses a private development database in `.localdb/` (port 5433). `npm run dev` starts it automatically; use `npm run db:start` before other commands after a
reboot and `npm run db:stop` to shut it down. Do not delete `.localdb/`; it holds the data.

To use an installed PostgreSQL instead, `npm run db:setup` asks for the `postgres` password, writes `.env`, applies migrations and seeds. An
"Authentication failed" error means the password in `DATABASE_URL` is wrong.

1. `npm install`
2. Copy `.env.example` to `.env`; set `DATABASE_URL` and `SESSION_SECRET` (32+ characters).
3. `npm run db:migrate`, then `npm run db:seed`
4. `npm run dev`

Demo accounts (development only; the seed refuses to run with `NODE_ENV=production`):

- Admin: `admin@quickmeds.local` / `Admin@12345`
- Customer: `customer@quickmeds.local` / `Customer@12345`

## Preview mode (no database)

With `DATABASE_URL` unset, or `DEMO_MODE="true"`, the app serves sample data from `lib/demo/` for UI-only
deployments. Visitors browse as a sample admin user. `lib/demo/db.ts` only reads; every server action that
writes must return `DEMO_MESSAGE` when `isDemo`. A page that uses a new query shape must work in this mode too.

## Layout

```
prisma/             schema.prisma, migrations/, seed.ts
src/
  app/              Routes
    products/       Catalog and product detail
    cart/ checkout/ orders/ prescriptions/
    login/ register/
    profile/        Account details, history, password change
    admin/          Dashboard, products, orders, prescriptions
    api/            health check, authorized prescription file download
  actions/          Server actions: auth, orders, prescriptions, admin
  components/       UI components
  lib/
    rules.ts        Pure business rules and limits
    orders.ts       Order placement and status changes (transactions)
    validation.ts   Zod schemas for all input
    session.ts      Sessions, requireUser, requireAdmin
    uploads.ts      Private file storage
    file-type.ts    Upload type detection and size limit
    catalog.ts      "Sellable product" filter
    cart-store.ts   Client cart in localStorage
    demo/           Preview mode: switch, sample records, read-only database stand-in
    sample-catalog.ts Sample products shared by the seed and preview mode
    pricing.ts      Discount and substitute savings
    money.ts db.ts
public/images/      Original SVG artwork
tests/              Vitest tests
uploads/            Prescription files (git-ignored)
```

## Domain rules (do not weaken)

- **Buy now** opens `/checkout?buy=<productId>` for that item only and leaves the cart unchanged.
- **Money** is an integer in paise (`pricePaise`, `totalPaise`). Format with `formatPrice`. No floats.
- **Server is authoritative.** The client sends only product ids and quantities. Price, stock, expiry and
  prescription requirement are read from the database in `placeOrder`.
- **Expired or inactive products** are never listed or sold. Customer-facing queries use `sellableWhere()`.
- **Stock** changes use conditional updates inside a transaction so concurrent orders cannot oversell.
- **Prescriptions:** an order containing a prescription medicine needs the customer's own unused,
  non-rejected prescription, uploaded within `PRESCRIPTION_VALID_DAYS`. The order cannot progress until an
  admin approves it. Rejecting it cancels pending orders that use it.
- **Order status:** `PENDING -> CONFIRMED -> SHIPPED -> DELIVERED`; cancel only from `PENDING` or `CONFIRMED`.
  Cancelling restocks items and releases the prescription. Change status only through `changeOrderStatus`.
- **Fulfilment:** home delivery needs an address and PIN code; pickup stores neither. Both use the same order
  statuses, shown through `statusLabel`.
- **History is preserved.** Order items copy name and price. Hide products with `isActive`; do not delete them.

## Design and content

- Brand is QuickMeds: teal primary, orange accent. Apollo 24|7 and PlatinumRx are inspiration only; never copy
  their names, logos, images or text.
- The home banner is a Three.js scene (`components/hero-scene.ts`), loaded on demand by `hero-3d.tsx`, with
  `public/images/hero.svg` as fallback. Keep the reduced-motion and cleanup handling.
- Use only original or properly licensed images. Product photos are uploaded in the admin panel and stored in
  `uploads/products/`; otherwise `components/product-art.tsx` draws a pack
  from the product's name and `dosageForm`.
- Do not add claims the app cannot back up (delivery times, ratings, testimonials, licences).
- Substitutes require the same `saltComposition` and `dosageForm`. Compare price per unit and keep the
  "ask your doctor or pharmacist" note.

## Security

- Prescriptions are private medical data. Keep them in `uploads/`, never in `public/`, never committed, and
  never log their contents. Serve them only through `api/prescriptions/[id]/file` (owner or admin).
- Server actions are public endpoints. Each one authenticates itself (`requireUser` / `requireAdmin`) and
  validates input with Zod. Layout checks alone are not enough; protected pages check too.
- Scope customer queries by `userId`.
- Sessions carry a version derived from the password hash, so a password change signs out other devices.
- Validate uploads by file content, not by the browser's MIME type or file name.

## Conventions

- Server Components by default; add `"use client"` only for interactivity.
- Mutations are server actions in `src/actions/`; use API routes only for non-UI access such as file downloads.
- `params` and `searchParams` are promises; await them.
- Pages that read live data without reading the session need `export const dynamic = "force-dynamic"`.
- Import with the `@/` alias. Reuse the classes in `globals.css` (`card`, `btn`, `input`, `label`, `badge`).
- Keep `lib/rules.ts` free of database and framework imports, and add tests when rules change.
- Schema changes go through a new migration; do not edit applied migrations.

## Not yet built (needed before real use)

- Online payments, email or SMS notifications, password reset
- Rate limiting on login, registration and upload
- Object storage for uploads (local disk does not persist on serverless hosts) and malware scanning
- Per-batch stock (each product currently holds one batch and expiry date)
- Pagination, audit log of pharmacist actions, GST invoicing
- Legal compliance review for selling medicines online in the target country
