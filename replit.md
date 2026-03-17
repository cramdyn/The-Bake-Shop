# Sweet Shabbos Bakery

## Overview

pnpm workspace monorepo using TypeScript. Sweet Shabbos Bakery — a weekly Shabbos dessert ordering system for a home bakery. Customers browse the weekly menu, add items, and submit orders. Admins manage products, set this week's menu, view orders, send billing messages, and configure settings.

## Stack

- **Monorepo tool**: pnpm workspaces
- **Node.js version**: 24
- **Package manager**: pnpm
- **TypeScript version**: 5.9
- **API framework**: Express 5
- **Database**: PostgreSQL + Drizzle ORM
- **Validation**: Zod (`zod/v4`)
- **API codegen**: Orval (from OpenAPI spec in `lib/api-spec/openapi.yaml`)
- **Build**: esbuild (CJS bundle)
- **Frontend**: React + Vite, TanStack Query, Zustand, Framer Motion, Tailwind CSS
- **Storage**: Replit Object Storage (GCS-backed) for product images
- **Brand**: Color `#c7676f`, logo at `artifacts/sweet-shabbos/public/logo.png`

## Structure

```text
artifacts-monorepo/
├── artifacts/
│   ├── api-server/         # Express API server (port 8080)
│   │   └── src/
│   │       ├── routes/     # products.ts, menu.ts, orders.ts, settings.ts, auth.ts, storage.ts
│   │       └── lib/        # objectStorage.ts, objectAcl.ts
│   ├── sweet-shabbos/      # React+Vite frontend at /
│   │   └── src/
│   │       ├── pages/
│   │       │   ├── customer/  # Menu.tsx (card grid), Checkout.tsx, Success.tsx
│   │       │   └── admin/     # AdminLayout.tsx, Login.tsx, Orders.tsx, Billing.tsx
│   │       │                  # Products.tsx, AdminMenu.tsx, Settings.tsx
│   │       └── store/      # use-store.ts (Zustand: cart, admin auth)
│   └── mockup-sandbox/
├── lib/
│   ├── api-spec/           # openapi.yaml + Orval config
│   ├── api-client-react/   # Generated React Query hooks (useListProducts, useSaveMenu, etc.)
│   ├── api-zod/            # Generated Zod schemas
│   └── db/                 # Drizzle schema + connection
│       └── src/schema/     # settings.ts, products.ts, menu-items.ts, orders.ts, order-items.ts
└── package.json
```

## Application Features

### Customer Flow
- Browse this week's menu as beautiful image cards (2-column grid on desktop)
- Each card shows: photo (or emoji if no photo), name, description, price, +/- stepper
- Checkout with name/address/phone
- Order confirmation with delivery details and payment instructions

### Admin Flow (password: `baking123`, changeable in Settings)
- **Orders Tab**: View orders for current week, mark as delivered, stat chips
- **Billing Tab**: Copy bill message per customer (Venmo/PayPal links)
- **Products Tab**: Permanent product catalog — add/edit/delete products with photo upload. Upload once, reuse every week.
- **Menu Tab**: Select which products are on this week's menu by clicking tiles. Selected = highlighted + checkmark; unselected = grayed out.
- **Settings Tab**: Business name, delivery window, Venmo/PayPal handles, password

## API Routes (all under /api)
- `GET /api/products` — list all products in catalog
- `POST /api/products` — create product (name, description, price, emoji, imageUrl)
- `PATCH /api/products/:id` — update product
- `DELETE /api/products/:id` — delete product
- `GET /api/menu?week=YYYY-MM-DD` — this week's menu (joined with products, includes imageUrl)
- `POST /api/menu` — save week's menu `{ week, productIds: string[] }`
- `GET /api/orders?week=YYYY-MM-DD` — orders with items
- `POST /api/orders` — create order
- `PATCH /api/orders/:id` — update order status
- `GET /api/settings` — all settings
- `POST /api/settings` — upsert setting
- `POST /api/auth` — admin login (checks settings.password)
- `POST /api/storage/uploads/request-url` — get GCS presigned upload URL
- `GET /api/storage/objects/*` — serve uploaded images

## Image Upload Flow
Two-step presigned URL upload (no file passes through backend):
1. `POST /api/storage/uploads/request-url` → get `{ uploadURL, objectPath }`
2. `PUT uploadURL` with the file bytes → direct to GCS
3. Store `objectPath` in `products.image_url`
4. Serve via `GET /api/storage${objectPath}`

## Database Tables
- `settings` — key/value (businessName, deliveryWindow, venmo, paypal, password)
- `products` — product catalog (id, name, description, price, emoji, image_url, created_at)
- `menu_items` — weekly menu (id, week, product_id FK→products, position)
- `orders` — (id, week, customer_name, address, phone, total, status, created_at)
- `order_items` — (id, order_id FK, item_name, qty, price)

## Weekly Logic
"Current week" = Monday of current week (ISO date YYYY-MM-DD). All menus and orders are scoped to this key.

## Codegen Workflow
After changing `lib/api-spec/openapi.yaml`:
```bash
pnpm --filter @workspace/api-spec run codegen
```
This regenerates `lib/api-client-react/src/generated/` and `lib/api-zod/src/generated/`.

## Default Admin Password
`baking123` (stored in settings table under key `password`)

## Key Implementation Notes
- Wouter v3: use explicit routes (no `/admin*` wildcards) — they don't match sub-paths
- ApiError: access parsed body via `err.data` not `err.response.data`
- `useQueryClient` must import from `@tanstack/react-query`, NOT `@workspace/api-client-react`
- Admin auth state persisted in `sessionStorage` via Zustand persist middleware
- Image serving URL: `/api/storage` + `objectPath` (objectPath already starts with `/objects/`)
