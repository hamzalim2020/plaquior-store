# Plaquior Store

## Overview

A premium mobile-first e-commerce store for gold-plated jewelry (Plaquior) and luxury watches, built on a pnpm workspace monorepo.

## Stack

- **Monorepo tool**: pnpm workspaces
- **Node.js version**: 24
- **Package manager**: pnpm
- **TypeScript version**: 5.9
- **Frontend**: React + Vite (artifacts/plaquior) — deployed at `/`
- **API framework**: Express 5 (artifacts/api-server) — deployed at `/api`
- **Database**: PostgreSQL + Drizzle ORM
- **Validation**: Zod (`zod/v4`), `drizzle-zod`
- **API codegen**: Orval (from OpenAPI spec)
- **Build**: esbuild (CJS bundle)

## Plaquior Store Features

### Storefront
- Homepage with hero section and featured products
- Shop page with category filters, search, and in-stock toggle
- Product detail page with image gallery, pricing, WhatsApp order button
- Shopping cart with guest checkout (no login required)
- Payment methods: WhatsApp ordering and Cash on Delivery

### Admin Dashboard (password-protected)
- Default password: `plaquior2024` (set via `ADMIN_PASSWORD` env var)
- Dashboard with order and product stats
- Full CRUD for products (title, price, images, category, stock status)
- Full CRUD for categories
- Order management with status updates

### WhatsApp Integration
- WhatsApp number placeholder: `212600000000` — find and replace in `artifacts/plaquior/src/pages/storefront/cart.tsx`

## Key Commands

- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)
- `pnpm --filter @workspace/api-server run dev` — run API server locally
- `pnpm --filter @workspace/plaquior run dev` — run frontend locally

## Database Tables

- `categories` — product categories (name, slug, description)
- `products` — products (title, slug, price, discountedPrice, images[], categoryId, inStock, featured)
- `orders` — customer orders (customerName, phone, address, paymentMethod, status, items JSON, totalAmount)

## API Routes

- `GET/POST /api/categories`
- `GET/PATCH/DELETE /api/categories/:id`
- `GET/POST /api/products`
- `GET /api/products/featured`
- `GET /api/products/stats`
- `GET/PATCH/DELETE /api/products/:id`
- `GET/POST /api/orders`
- `GET /api/orders/stats`
- `GET/PATCH /api/orders/:id`
- `POST /api/admin/verify`

See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details.
