# Akshara Fruits Cart

Full-stack replacement for the static customer page + localStorage admin.

**Stack:** Next.js 15 (App Router) · TypeScript · Tailwind CSS 4 · PostgreSQL · Drizzle ORM · jose (signed-cookie admin auth) · English/Kannada switching.

## What it does
- **Customer shop (`/`)** – fruit grid, search, +/− quantity, cart sheet, order form (details remembered on the device). Orders are saved in the database, then the customer sends them on WhatsApp from the confirmation page (`/order/[id]`).
- **Admin (`/admin`)** – password login, live orders list (auto-refreshes every 30s), one-tap status changes, call/WhatsApp the customer, daily stats. **Fruits & prices** page: add, edit, hide (out of stock), delete.
- **Language** – EN / ಕನ್ನಡ toggle on every screen, stored in a cookie. Fruit names have both languages.
- **Safe by default** – prices are always recalculated on the server, admin routes are protected by middleware *and* inside every server action, orders store a snapshot of items/prices.

## Run locally
```bash
npm install
cp .env.example .env.local     # fill in the values
npm run db:push                # creates tables
npm run db:seed                # adds the 11 starter fruits
npm run dev                    # http://localhost:3000  (admin: /admin)
```
Free Postgres: Neon or Supabase → copy the connection string into `DATABASE_URL`.

## Deploy (Vercel)
1. Push to GitHub, import in Vercel.
2. Add the 4 env vars from `.env.example`.
3. Run `npm run db:push` and `npm run db:seed` once against the production `DATABASE_URL`.

## Structure
```
src/db/            schema, connection, seed
src/lib/           i18n dictionary, auth/session, formatting, WhatsApp links
src/app/           storefront, order page, admin (login + panel), server actions
src/components/    Storefront, CartSheet, Stepper, LangSwitch, admin widgets
src/middleware.ts  protects /admin
```
Add a language string in `src/lib/i18n.ts` (both `en` and `kn` — TypeScript will complain if one is missing).
