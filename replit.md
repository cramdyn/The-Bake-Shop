# Workspace

## Overview

pnpm workspace monorepo using TypeScript. Sweet Shabbos Bakery — a weekly Shabbos dessert ordering system for a home bakery.

## Stack

- **Monorepo tool**: pnpm workspaces
- **Node.js version**: 24
- **Package manager**: pnpm
- **TypeScript version**: 5.9
- **API framework**: Express 5
- **Database**: PostgreSQL + Drizzle ORM
- **Validation**: Zod (`zod/v4`), `drizzle-zod`
- **API codegen**: Orval (from OpenAPI spec)
- **Build**: esbuild (CJS bundle)
- **Frontend**: React + Vite, TanStack Query, Zustand, Framer Motion, Tailwind CSS

## Structure

```text
artifacts-monorepo/
├── artifacts/
│   ├── api-server/         # Express API server (port 8080)
│   ├── sweet-shabbos/      # React+Vite frontend (port 21774) at /
│   └── mockup-sandbox/     # Design mockup server
├── lib/
│   ├── api-spec/           # OpenAPI spec + Orval codegen config
│   ├── api-client-react/   # Generated React Query hooks
│   ├── api-zod/            # Generated Zod schemas from OpenAPI
│   └── db/                 # Drizzle ORM schema + DB connection
├── scripts/
├── pnpm-workspace.yaml
├── tsconfig.base.json
├── tsconfig.json
└── package.json
```

## Application Features

### Customer Flow
- Browse weekly Shabbos dessert menu with item steppers
- Checkout with name/address/phone form
- Order confirmation with delivery details
- Payment collected after delivery (Venmo/PayPal)

### Admin Flow (password: baking123)
- **Orders Tab**: View/manage orders by week, mark as delivered, stat chips
- **Billing Tab**: Copy bill message for each customer (Venmo/PayPal)
- **Menu Tab**: Set up to 4 menu items for the current week
- **Settings Tab**: Business name, delivery window, payment handles, password

## API Routes (all under /api)
- `GET /api/menu?week=YYYY-MM-DD` — week's menu items
- `POST /api/menu` — save/replace week's menu
- `GET /api/orders?week=YYYY-MM-DD` — orders with items
- `POST /api/orders` — create order
- `PATCH /api/orders/:id` — update order status
- `GET /api/settings` — all settings
- `POST /api/settings` — upsert a setting
- `POST /api/auth` — admin login

## Database Tables
- `settings` — key/value store (businessName, deliveryWindow, venmo, paypal, password)
- `menu_items` — weekly menu items (id, week, name, description, price, emoji, position)
- `orders` — customer orders (id, week, customerName, address, phone, total, status, createdAt)
- `order_items` — line items per order (id, orderId, itemName, qty, price)

## Design System
Apple Human Interface Guidelines:
- Font: system-ui/-apple-system/"SF Pro Display"
- Accent: #0071E3 (blue), #34C759 (green), #FF9500 (orange)
- Background: #FFFFFF / #F2F2F7
- Cards: 12px radius, 0.5px border rgba(0,0,0,0.1)
- Page container: max-width 480px, centered

## Weekly Logic
"Current week" = Monday of current week (ISO date YYYY-MM-DD). All orders and menus scoped to this key.

## Default Admin Password
`baking123` (stored in settings table, changeable via Settings tab)
