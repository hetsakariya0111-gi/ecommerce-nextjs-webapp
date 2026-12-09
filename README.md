# ShopKart

A production-ready e-commerce storefront built with the **Next.js App Router**, **TypeScript** and
**Tailwind CSS**, backed by **MongoDB / Mongoose** and **Auth.js**.

## Features

### Storefront (User Side)

- Home page with hero, featured products, categories and new arrivals (ISR)
- Product catalogue with server-side pagination, search, sort and category/subcategory/brand/price filters
- Product detail pages (`generateStaticParams` + ISR) with variants, stock status, Suspense-loaded reviews and related products
- Persistent shopping cart (Zustand + `localStorage` for guests) with automatic DB cart merge on login (`CartSync`)
- Wishlist toggle on product cards and product detail pages, plus `/wishlist` page
- Cash-on-Delivery checkout (React Hook Form + Zod) with server-side stock checks and order totals
- Order history, status timeline, self-service cancellation (`PENDING`/`CONFIRMED`), 7-day return requests (`DELIVERED`), and verified-buyer reviews (create, edit, delete)

### Admin Panel (`/admin`, `ADMIN` role only)

- Admin dashboard with order-status statistics and ledger-based revenue cards (Today, Yesterday, This week, Last week, All time), recent orders and low-stock alerts
- Order management with status tabs (defaulting to Pending), search, pagination and transition-validated status updates
- Product CRUD (create, edit, soft-delete when referenced by existing orders) with search, category filter and storefront revalidation

## Tech stack

- **Framework:** Next.js 15 (App Router), React 19, TypeScript, Tailwind CSS v4
- **Database:** MongoDB with Mongoose
- **Authentication:** Auth.js v5 (`next-auth`) — Credentials (bcrypt) + Google OAuth
- **State & Forms:** Zustand (`persist`), React Hook Form, Zod
- **Backend:** Server Actions + App Router Route Handlers with shared service layer

**Live demo:** [https://ecommerce-nextjs-webapp.vercel.app/](https://ecommerce-nextjs-webapp.vercel.app/)

## Getting started

1. **Install dependencies**

   ```bash
   npm install
   ```

2. **Create your environment file**

   Copy `.env.example` to `.env.local` and fill in the values:

   ```bash
   cp .env.example .env.local
   ```

   | Variable | Description |
   | --- | --- |
   | `STORE_NAME` | Store name used on the server |
   | `NEXT_PUBLIC_STORE_NAME` | Store name exposed to the browser |
   | `MONGODB_URI` | MongoDB connection string |
   | `AUTH_SECRET` | Random secret used by Auth.js |
   | `AUTH_GOOGLE_ID` | Google OAuth client id (optional) |
   | `AUTH_GOOGLE_SECRET` | Google OAuth client secret (optional) |

   `MONGODB_URI` and `AUTH_SECRET` are server-only and are **never** exposed with a `NEXT_PUBLIC_`
   prefix. Google sign in is only enabled when both Google variables are set.

3. **Run the dev server**

   ```bash
   npm run dev
   ```

   Open [http://localhost:3000](http://localhost:3000).

> The catalogue ships with sample data in `src/data/products.json`. The first time the products
> collection is found empty, the service layer seeds it from that file, so a fresh database still
> shows a full catalogue without any manual step.

## Test accounts & seed data

The bundled data can also be loaded ahead of time — and this is how the admin account is created:

```bash
npm run seed
```

It upserts every product from `src/data/products.json` **and** creates an administrator:

| Role | Email | Password |
| --- | --- | --- |
| Admin | `admin@example.com` | `admin123` |

Sign in with those credentials and open `/admin` to manage orders and products. Any account you
register through `/register` is a regular `USER`.

## Order lifecycle

Order status is a small state machine defined once in `src/lib/order-status.ts` and reused by both
the server (validation) and the UI (which buttons to show):

```
PENDING ──► CONFIRMED ──► SHIPPED ──► DELIVERED ──► RETURN_REQUESTED ──► RETURNED
   │            │                                          └──────────► RETURN_REJECTED
   ├──► REJECTED (admin)                                   
   └──► CANCELLED (user or admin)
```

| From | To | Who |
| --- | --- | --- |
| `PENDING` | `CONFIRMED` | Admin |
| `PENDING` | `REJECTED` | Admin |
| `PENDING` | `CANCELLED` | User or Admin |
| `CONFIRMED` | `SHIPPED` | Admin |
| `CONFIRMED` | `REJECTED` | Admin |
| `CONFIRMED` | `CANCELLED` | User or Admin |
| `SHIPPED` | `DELIVERED` | Admin |
| `DELIVERED` | `RETURN_REQUESTED` | User (within 7 days of delivery) |
| `RETURN_REQUESTED` | `RETURNED` | Admin |
| `RETURN_REQUESTED` | `RETURN_REJECTED` | Admin |

- Users may cancel a `PENDING`/`CONFIRMED` order and request a return after delivery (within the
  7-day window); every other move is admin-only.
- Cancelling, rejecting and returning put the stock back on the shelf.
- `CANCELLED`, `REJECTED`, `RETURNED` and `RETURN_REJECTED` are terminal.
- A reason is required for any cancellation, rejection or return.

**Revenue rules.** Revenue is recorded as an immutable ledger in `RevenueEntry`: when an order
becomes `DELIVERED` a `SALE` entry (`+total`) is written, and when it becomes `RETURNED` a
`REFUND` entry (`-total`) is written. `PENDING`, `CONFIRMED`, `SHIPPED`, `CANCELLED` and
`REJECTED` orders never count toward revenue. The admin dashboard's Today, Yesterday, This week
(Monday–now), Last week (previous Monday–Sunday) and All-time cards aggregate `RevenueEntry` on
the server.

## Scripts

| Command | Purpose |
| --- | --- |
| `npm run dev` | Start the development server |
| `npm run build` | Create a production build |
| `npm start` | Run the production build |
| `npm run lint` | Lint the project |
| `npm run typecheck` | Run TypeScript with no emit |
| `npm run seed` | Seed products and the admin test account |

## Project structure

```
src/
  app/            Routes (route groups: (store), (support), (auth), (account)) and admin / API handlers
  actions/        Server Actions (cart, order, product, profile, review)
  components/     UI components, including small client-only interactive pieces (CartSync, forms, badges)
  hooks/          Reusable client hooks (e.g. useHydrated)
  lib/
    services/     Data access for products, cart, orders, reviews, stats and users
    stores/       Zustand stores (cart, wishlist)
    validations/  Zod schemas
    mongodb.ts    Cached Mongoose connection
  models/         Mongoose models (User, Product, Cart, Order, Review, RevenueEntry)
  types/          Shared TypeScript types
  data/           Seed catalogue
```

## State management architecture

The app deliberately splits state by **who owns it**. There is no single global store — only the
state that genuinely needs to be shared lives in Zustand, and everything else stays where it is
used.

### 1. Why the shopping cart and wishlist live in Zustand

The cart and the wishlist are **cross-cutting client state**. The cart count is shown in the navbar,
the cart itself is edited on `/cart`, and products are added from the product detail page. The
wishlist behaves the same way. That state has to be readable and writable from unrelated components
that do not sit in a parent/child relationship, which is exactly the problem a shared store solves.

Zustand makes this cheap: a small store with a few actions, no boilerplate, and a `persist`
middleware that keeps the guest cart and wishlist in `localStorage` so they survive reloads.

**How cart sync works across login and logout.** For guests, the cart lives only in `localStorage`.
The `CartSync` component bridges that local store with MongoDB once a visitor signs in: on login,
any guest items in `localStorage` are sent to `mergeCartAction` (combining quantities for matching
product + variant pairs up to available stock) and the merged database cart becomes the local state.
While signed in, every cart change is mirrored back to the database (`replaceCartAction`), so the
database remains the source of truth at checkout. On logout, the local Zustand cart is cleared while
the account's saved cart stays intact in MongoDB for the next session.

### 2. Why modal/dropdown visibility stays in local `useState`

Ephemeral UI state — an open dropdown, an expanded panel, a hover tooltip — belongs to the component
that renders it. It is not shared, it does not need to persist, and no other part of the app cares
about it. Putting it in a global store would spread a component's private concerns across the whole
application and make the component harder to move or reuse. So this kind of state stays in local
`useState` (for example, `CollapsibleDetails` and the mobile menu).

The rule of thumb: **if only one component reads it, keep it local; if distant components read it,
lift it into a store.**

### 3. Why Zustand's `create()` needs no Provider

Zustand is not built on React context. A store created with `create()` is a plain module-level
object that holds state and exposes a hook (`useCartStore`). Components subscribe to it by importing
the hook directly, so there is no context tree to traverse and nothing to wrap the app in.

That is why the root layout is **not** wrapped in any Zustand provider: it simply renders the navbar
and pages, and each component that needs the cart or wishlist imports the store it wants. As a
bonus, this avoids a provider sitting above every route and keeps the server components free of
client-only concerns.

Because the persisted store is rehydrated on the client, components that read it during the first
render use the small `useHydrated()` hook to render a stable placeholder and avoid a hydration
mismatch.

### 4. Why backend-owned product data is fetched on the server

Products are owned by the database, not by the browser. The backend is the single source of truth:
the catalogue is seeded and read through the service layer, and only the server talks to MongoDB.

If the product list were duplicated into a Zustand store, the client copy would drift the moment an
admin edits a product, and every visitor would need to fetch and cache the whole catalogue before
rendering anything. Instead, pages such as `/products`, `/products/[slug]` and the category pages
fetch product data **on the server** (with static generation and ISR where it makes sense) and pass
it down as props. The client components then only layer *interaction* on top: the filter sidebar
updates the query string, and the server re-runs the query — so filtering, sorting and pagination
always reflect the latest data instead of a stale client-side copy.

The result is a clean split: **Zustand owns client-owned state (cart, wishlist); the server owns
backend-owned state (products, orders).**
