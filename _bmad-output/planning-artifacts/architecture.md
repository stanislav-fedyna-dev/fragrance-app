---
stepsCompleted: [1, 2, 3, 4, 5, 6, 7, 8]
lastStep: 8
status: 'complete'
completedAt: '2026-02-09'
inputDocuments:
  - product-brief-fragrance-app-2026-02-09.md
  - prd.md
  - ux-design-specification.md
workflowType: 'architecture'
project_name: 'fragrance-app'
user_name: 'Stanislav.fedyna'
date: '2026-02-09'
---

# Architecture Decision Document

_This document builds collaboratively through step-by-step discovery. Sections are appended as we work through each architectural decision together._

## Project Context Analysis

### Requirements Overview

**Functional Requirements (45 FR у 7 категоріях):**

| Категорія | FR | Архітектурне значення |
|-----------|-----|----------------------|
| User Management & Auth (FR1-6) | 3 ролі (guest, buyer, seller) + admin | RBAC, Google OAuth redirect-based, SMS verification, document upload, verification workflow |
| Product Catalog & Discovery (FR7-15) | Master Catalog CRUD, search, filters, multi-seller view | Центральна доменна модель, full-text search з автокомплітом, SSR для SEO, structured data, human URLs |
| Shopping & Orders (FR16-21) | Cart, Monobank payment, НП delivery | Payment gateway integration, 3DS в WebView, delivery API, order state machine |
| Seller Tools (FR22-30) | Listing від Master Catalog, decants, order mgmt, ТТН | Seller dashboard SPA, НП ТТН generation, photo upload/storage, inventory management |
| Trust & Safety (FR31-36) | Reviews, ratings, disputes (4 types) | Aggregated rating calculation, dispute state machine з SLA, photo evidence upload |
| Platform Administration (FR37-42) | Verification queue, moderation, stats | Admin panel, queue-based workflows, platform analytics |
| Notifications (FR43-45) | Telegram sellers, email buyers | Dual notification channels, background job system, template engine |

**Non-Functional Requirements (33 NFR):**

| Група | NFR | Архітектурний драйвер |
|-------|-----|----------------------|
| Performance (1-7) | LCP < 2.5s, API p95 < 500ms, 200 concurrent | SSR/SSG, CDN, DB query optimization, connection pooling |
| Security (8-15) | PII encryption, HTTPS, no card storage, rate limiting | Column-level encryption, Monobank tokenization, auth middleware, rate limiter |
| Scalability (16-19) | 200→3K orders/mo, 2K→15K catalog, CDN resize | Horizontal scaling capability, search indexing, image pipeline |
| Accessibility (20-24) | WCAG 2.1 AA, semantic HTML, keyboard nav | Radix UI primitives (shadcn/ui), semantic markup, a11y testing |
| Integration (25-29) | 4 external APIs з fallbacks | Circuit breaker pattern, retry logic, graceful degradation |
| Reliability (30-33) | 99.5% uptime, daily backups, zero tx data loss | Health checks, automated backups, transactional guarantees |

**Scale & Complexity:**

- Primary domain: **full-stack web** (SSR + SPA + REST API + external integrations)
- Complexity level: **medium-high**
- Estimated architectural components: **~12-15** (auth, catalog, listings, orders, payments, delivery, notifications, disputes, reviews, admin, images, search, seller dashboard, buyer dashboard)

### Technical Constraints & Dependencies

| Constraint | Джерело | Архітектурна імплікація |
|-----------|---------|------------------------|
| WebView-first (Telegram/Instagram) | UX Spec, 60-70% mobile | Redirect-based OAuth/3DS, no popups, performance budget JS < 150KB |
| Solo dev / маленька команда | Product Brief | Framework з максимальною продуктивністю, мінімум custom infra |
| Monobank Acquiring | PRD (FR17) | PCI на їхньому боці, redirect-based 3DS, webhook для статусу |
| Нова Пошта API | PRD (FR18-19, FR28) | Зовнішня залежність з fallback (ручне введення ТТН) |
| Hybrid rendering SSR + SPA | PRD, UX Spec | Framework з built-in SSR/SSG (Next.js) |
| Ukrainian market | PRD | `lang="uk"`, локалізація, грн, НП як primary delivery |
| Master Catalog seed | PRD | 2K-3K позицій до запуску, Fragrantica scraping або ручна курація |
| Budget: 80-120 робочих днів | PRD | Managed services де можливо, shadcn/ui для UI |
| Deployment Architecture | ADR-1 | Modular Monolith — solo dev constraint |

### Cross-Cutting Concerns Identified

| Concern | Компоненти, які впливає | Складність |
|---------|------------------------|------------|
| **Authentication & Authorization** | Всі модулі, 4 ролі (guest/buyer/seller/admin) | Medium — RBAC, session mgmt, OAuth |
| **Payment Processing** | Orders, checkout, disputes, refunds, seller payouts | **Critical** — idempotency + pessimistic locking + webhook verification + event sourcing |
| **Order Lifecycle & SLA** | Orders, payments, delivery, disputes, notifications | **Critical** — state machine + background jobs + auto-escalation + event sourcing lite |
| **Delivery Integration** | Orders, seller tools, tracking, cost calculation | Medium — НП API, ТТН generation, status polling |
| **Trust & Rating System** | Product cards, seller profiles, search sorting, admin moderation | Medium — aggregation, badge calculation, threshold triggers, **cache invalidation** |
| **Notification System** | Orders, disputes, verification, reviews, SLA | **Medium-High** — 30+ templates, 2 channels, routing, BullMQ queue |
| **Image Pipeline** | Products, seller photos, dispute evidence, avatars | Medium — upload → process (sharp) → store (R2) → serve (CDN) |
| **SEO** | All public pages | Medium — SSR/ISR, meta tags, structured data, sitemap, canonical URLs |
| **Background Job System** | SLA timers, notifications, image processing, НП polling, stock timeout | **High** — BullMQ + Redis, обов'язковий від Day 1 |
| **Cache Invalidation** | Product Cards, catalog, trust badges | Medium — ISR on-demand revalidation при зміні ratings/listings |
| **Inventory Management** | Checkout, listings, orders | Medium-High — pessimistic locking, stock reservation timeout (15 хв) |
| **PII Protection** | Seller docs, buyer addresses, payment data | Medium — encryption at rest, consent, access control |
| **Internal Event Bus** | Order→Notifications, Order→Delivery, Review→Trust | Medium — loose coupling між модулями навіть в моноліті |

### Architectural Patterns Identified

| Pattern | Де застосовується | Rationale |
|---------|-------------------|-----------|
| **Modular Monolith** | Overall architecture | Solo dev, extractable modules, route-based code splitting |
| **Event Sourcing Lite** | Orders, Payments | order_events + payment_events таблиці: audit trail + notification trigger + analytics |
| **CQRS-lite** | Catalog read vs seller write | Read-optimized views (denormalized) для каталогу, normalized tables для operations |
| **Internal Event Bus** | Order → інші модулі | EventEmitter in-process, loose coupling, notification dispatch |
| **Saga Pattern** | Dispute → Refund → Order | Orchestrated sequence з compensation logic, idempotent steps |
| **Master Catalog Immutability** | Catalog core fields | Name/brand/slug immutable після створення (SEO), metadata mutable з versioning |

### Technology Stack (15 Architecture Decision Records)

| Layer | Рішення | ADR | Rationale |
|-------|---------|-----|-----------|
| **Architecture** | Modular Monolith, Internal Event Bus | #1, GoT-2 | Solo dev, extractable modules |
| **Framework** | Next.js 15 (App Router, RSC, ISR) | #6 | shadcn/ui native, RSC для performance, ISR для catalog |
| **Language** | TypeScript, Zod validation | #9 | Type safety end-to-end |
| **UI** | Tailwind CSS + shadcn/ui (Radix) | UX Spec | Accessible, owned code, premium customization |
| **Database** | PostgreSQL + Drizzle ORM | #7 | FTS, JSONB, materialized views, pessimistic locking |
| **Auth** | NextAuth (Auth.js) v5 | #8 | Google OAuth redirect-based, email/pwd, RBAC |
| **API** | Server Actions + tRPC + REST webhooks | #9 | Hybrid: max productivity, type safety, webhook support |
| **Search** | PostgreSQL FTS + pg_trgm | #3 | Sufficient for 15K, extractable interface |
| **Background Jobs** | BullMQ + Redis | #11 | Delayed jobs, retries, priorities, Bull Board dashboard |
| **Caching** | ISR (on-demand) + Redis + Cloudflare CDN | #12 | Three-tier: CDN (static) + ISR (pages) + Redis (data) |
| **Image Storage** | Cloudflare R2 + CDN | #14 | Zero egress, S3-compatible, native Cloudflare CDN |
| **Email** | Resend + React Email | #13 | React templates, 3K/mo free, excellent deliverability |
| **Notifications** | Telegram Bot API + Resend | #13 | Free Telegram, BullMQ queue, template registry + channel routing |
| **Payments** | Monobank Acquiring | #5 | Idempotent, event-sourced, pessimistic inventory locking |
| **Delivery** | Нова Пошта API | PRD | ТТН generation, tracking, cost calc, fallback to manual |
| **Hosting** | VPS (Hetzner) + Cloudflare | #10 | Predictable cost, ~50ms latency to UA, full control |
| **Monitoring** | Sentry + Better Stack + pino | #15 | Error tracking, uptime alerts, structured logging |

### Infrastructure Overview

```
┌─────────────────────────────────────────────────────────┐
│                    Cloudflare                            │
│  DNS + CDN + DDoS + SSL                                 │
│  ┌─────────┐  ┌──────────────┐                          │
│  │ R2      │  │ CDN Cache    │                          │
│  │ (images)│  │ (static/ISR) │                          │
│  └─────────┘  └──────────────┘                          │
└──────────────────────┬──────────────────────────────────┘
                       │
                       ▼
┌──────────────────────────────────────────────────────────┐
│              Hetzner VPS (CX22, 4GB RAM)                 │
│  ┌──────────────┐  ┌──────────┐  ┌───────────────────┐  │
│  │ Next.js 15   │  │PostgreSQL│  │ Redis             │  │
│  │ (standalone) │  │ 16+      │  │ (BullMQ + cache)  │  │
│  │ PM2 managed  │  │          │  │                   │  │
│  └──────────────┘  └──────────┘  └───────────────────┘  │
└──────────────────────────────────────────────────────────┘
                       │
          ┌────────────┼────────────┐
          ▼            ▼            ▼
   ┌───────────┐ ┌──────────┐ ┌──────────┐
   │ Monobank  │ │ Нова     │ │ Telegram │
   │ Acquiring │ │ Пошта API│ │ Bot API  │
   └───────────┘ └──────────┘ └──────────┘
```

### Dependency Graph — Critical Paths

**Order Critical Path (highest risk):**
```
Checkout → Stock Lock → Monobank Payment → 3DS → Webhook → Order Created
→ [BullMQ] Seller Notification → Seller Confirm (24h SLA)
→ НП ТТН → Ship → Track → Deliver → Review → Trust Update → Cache Invalidation
```

**Failure at any point requires graceful recovery:** idempotent payments, stock release on timeout, retry queues, fallback notifications.

## Starter Template Evaluation

### Primary Technology Domain

**Full-stack web application** (SSR + SPA hybrid) based on project requirements analysis. Technology stack fully determined through 15 ADR decisions in Project Context Analysis.

### Starter Options Considered

| Starter | Покриття stack | Pros | Cons |
|---------|---------------|------|------|
| **create-t3-app** | 7/9 core tech | tRPC + NextAuth + Drizzle + Tailwind з коробки, env validation, conventions | Додати shadcn/ui + BullMQ вручну |
| **create-next-app** | 3/9 core tech | Чистий старт, офіційний | Все крім Next.js/TS/Tailwind — вручну |
| **Custom scaffold** | Повний контроль | Максимальна гнучкість | Зайвий час на setup при 80-120 днів бюджету |

### Selected Starter: create-t3-app

**Rationale for Selection:**

1. **7/9 технологій з коробки** — Next.js, TypeScript, tRPC, NextAuth, Drizzle, Tailwind, Zod
2. **Env validation** — `@t3-oss/env-nextjs` валідує API keys через Zod при build
3. **Convention-driven structure** — `src/server/` + `src/app/` + `src/trpc/` відповідає Modular Monolith pattern
4. **Активно maintained** — велика community, повна документація
5. **shadcn/ui додається за 1 команду** після scaffold (Tailwind вже налаштований)

**Initialization Command:**

```bash
# 1. Scaffold T3 app
npm create t3-app@latest fragrance-app
# Options: TypeScript, tRPC, NextAuth, Drizzle, Tailwind, App Router

# 2. Add shadcn/ui
cd fragrance-app
npx shadcn@latest init

# 3. Add core shadcn components (з UX spec)
npx shadcn@latest add button input dialog sheet select toast avatar badge card tabs accordion skeleton tooltip separator scroll-area radio-group carousel dropdown-menu

# 4. Add additional dependencies
npm install bullmq ioredis resend @react-email/components
npm install sharp
npm install pino pino-pretty
npm install @sentry/nextjs
```

**Architectural Decisions Provided by Starter:**

**Language & Runtime:**
TypeScript strict mode, ESLint configured for Next.js + TypeScript

**Styling Solution:**
Tailwind CSS з postcss, ready for shadcn/ui init

**API Layer:**
tRPC router з type inference end-to-end, Server Actions ready (Next.js App Router)

**Auth:**
NextAuth v5 з session provider, middleware, Google OAuth provider ready

**ORM:**
Drizzle ORM з schema examples, migration setup, database connection configuration

**Validation:**
Zod через tRPC input schemas + `@t3-oss/env-nextjs` environment variable validation

**Code Organization:**
```
src/
├── app/          # Next.js App Router (pages, layouts, routes)
├── server/       # Backend (db, auth, api logic)
│   ├── db/       # Drizzle schema, migrations, connection
│   └── api/      # tRPC routers
├── trpc/         # tRPC client/server setup
├── components/   # UI components (shadcn/ui + custom)
│   └── ui/       # shadcn/ui base components
├── lib/          # Utilities (cn(), helpers)
└── styles/       # Global CSS, Tailwind config
```

**Development Experience:**
Hot reloading via Turbopack, TypeScript checking, ESLint, structured project conventions

**Note:** Project initialization using this command should be the first implementation story.

## Core Architectural Decisions

### Decision Priority Analysis

**Critical Decisions (Block Implementation):**

All critical technology decisions made through 15 ADR rounds in Project Context Analysis (see Technology Stack table). Additional critical decisions below.

**Important Decisions (Shape Architecture):**

| # | Decision | Choice | Rationale |
|---|----------|--------|-----------|
| D1 | Session Strategy | Database sessions (PostgreSQL) | Миттєва інвалідація для seller blocking (FR42). Drizzle adapter з коробки |
| D2 | Server State Management | tRPC + React Query (T3 default) | Auto-caching, invalidation, optimistic updates. Йде з T3 |
| D3 | Client State Management | Zustand (cart, UI state) | 1KB, простий API, не потребує provider |
| D4 | URL State | searchParams (nuqs або manual) | Filters, sort, pagination — SEO-friendly, shareable |
| D5 | Complex Forms | React Hook Form + Zod | Client validation, field-level errors, shared Zod schemas |
| D6 | Simple Mutations | Server Actions + Zod | Zero client JS, progressive enhancement |
| D7 | Testing: Unit/Integration | Vitest | Fast, ESM-native, Drizzle test utils compatible |
| D8 | Testing: E2E | Playwright | Critical paths: checkout, seller product add, disputes |
| D9 | Deployment Method | Docker Compose | Reproducible env, easy rollback, one command dev setup |
| D10 | CI/CD | GitHub Actions | Lint → Test → Build → SSH deploy → PM2 restart |
| D11 | Error Handling | Typed tRPC error codes + Error boundaries + Sentry | UNAUTHORIZED, NOT_FOUND, PAYMENT_FAILED, STOCK_UNAVAILABLE |
| D12 | Logging | pino (structured JSON) | correlationId per request, Sentry breadcrumbs |

**Deferred Decisions (Post-MVP):**

| Decision | Defer to | Rationale |
|----------|----------|-----------|
| i18n framework | If expanding beyond UA | MVP Ukrainian only, hardcoded strings |
| Dark mode | v1.1 | CSS custom properties ready, override :root |
| PWA / Service Worker | v1.1 | Add to Home Screen, push notifications |
| WebSocket / SSE | v2 | Live availability updates |
| API versioning | v2 (public API) | MVP = internal API only (tRPC) |

### Data Architecture

**Database:** PostgreSQL + Drizzle ORM (ADR-7)

**Schema Organization:**
- Drizzle schemas organized by domain module: `src/server/db/schema/`
- Separate schema files: `catalog.ts`, `listings.ts`, `orders.ts`, `users.ts`, `reviews.ts`, `disputes.ts`, `notifications.ts`
- Shared types exported from `src/server/db/schema/index.ts`

**Migration Strategy:**
- Drizzle Kit for schema migrations (`drizzle-kit push` for dev, `drizzle-kit generate` + `drizzle-kit migrate` for production)
- Migrations committed to git, applied in CI/CD pipeline before deploy

**Data Validation:**
- Zod schemas as single source of truth
- Shared between: tRPC input validation, React Hook Form client validation, Server Action validation
- Drizzle schema types derived from Zod where possible (`createInsertSchema` from drizzle-zod)

**Caching:** Three-tier strategy (ADR-12)
- Cloudflare CDN: static assets (1yr), images (30d)
- Next.js ISR: product cards (5min, on-demand revalidation), catalog pages (1min)
- Redis: НП directory (24h), search suggestions (5min), session data

### Authentication & Security

**Auth:** NextAuth (Auth.js) v5 (ADR-8)

**Session:** Database sessions in PostgreSQL
- Drizzle adapter for NextAuth
- Session includes: userId, role, sellerId (if seller)
- Instant revocation capability for admin blocking

**Authorization (RBAC):**

| Role | Access |
|------|--------|
| guest | Public catalog, product cards, seller profiles (read-only) |
| buyer | + Cart, checkout, orders, favorites, reviews, disputes |
| seller | + Seller dashboard, listings CRUD, order management, ТТН |
| admin | + Admin panel, verification, moderation, catalog CRUD |

**Middleware chain:**
```
Request → Rate Limiter → Auth (NextAuth) → RBAC Check → Route Handler
```

**Security measures:**
- PII encryption at rest: pgcrypto for sensitive columns (passport data, phone numbers)
- HTTPS enforced via Cloudflare
- Rate limiting: auth endpoints (10 req/min), API (100 req/min), webhooks (exempt)
- CSRF: NextAuth built-in CSRF protection
- XSS: React auto-escaping + CSP headers via Cloudflare
- SQL injection: Drizzle parameterized queries (no raw SQL without explicit escaping)

### API & Communication Patterns

**API Layer (ADR-9):**

| Type | Use | Example |
|------|-----|---------|
| tRPC queries | Complex data fetching with filters/pagination | Catalog search, seller dashboard stats, order list |
| tRPC mutations | Complex mutations with multi-step logic | Create order, process dispute |
| Server Actions | Simple form mutations | Add to favorites, confirm order, update profile |
| REST Route Handlers | External webhooks | Monobank payment callback, НП status webhook |

**Internal Event Bus:**
- In-process EventEmitter for loose coupling
- Events: `order.created`, `order.confirmed`, `order.shipped`, `order.delivered`, `review.created`, `dispute.opened`, `seller.verified`
- Listeners dispatch to BullMQ notification queue

**Error Handling:**
- tRPC custom error codes: `UNAUTHORIZED`, `FORBIDDEN`, `NOT_FOUND`, `PAYMENT_FAILED`, `STOCK_UNAVAILABLE`, `SELLER_TIMEOUT`, `VALIDATION_ERROR`
- Server Actions return: `{ success: boolean, error?: { code: string, message: string }, data?: T }`
- External API calls: try/catch → retry via BullMQ → fallback → Sentry capture
- Client: Error boundaries per route segment, toast for recoverable errors, full page for fatal

### Frontend Architecture

**Rendering Strategy (from ADR-6 + UX Spec):**

| Zone | Rendering | State | Rationale |
|------|-----------|-------|-----------|
| Public catalog/cards | RSC + ISR | tRPC prefetch (server) | SEO, LCP < 2.5s |
| Checkout modal | Client component | React Hook Form + Zustand (cart) | Interactive form |
| Buyer dashboard | Client components | tRPC + React Query | Behind auth, SPA feel |
| Seller dashboard | Client components | tRPC + React Query | Complex forms, tables |
| Admin panel | Client components | tRPC + React Query | Internal tool |

**Component Architecture:**
- `src/components/ui/` — shadcn/ui base components (Button, Dialog, Sheet, etc.)
- `src/components/product/` — Domain components (ProductCard, SellerBadge, NotesPyramid)
- `src/components/checkout/` — Checkout components (MicroCheckout, NPAutocomplete)
- `src/components/seller/` — Seller dashboard components
- `src/components/layout/` — Header, Footer, Navigation

**Bundle Optimization:**
- React Server Components for static parts (zero JS shipped)
- Dynamic imports for heavy components: `dynamic(() => import('./NotesPyramid'))`
- Route-based code splitting (Next.js automatic)
- Image optimization: next/image + Cloudflare R2
- Font optimization: next/font for Playfair Display + Inter

**Form Strategy:**
- React Hook Form + Zod for complex forms (checkout, seller product form, registration)
- Server Actions for simple mutations (favorite toggle, order confirm)
- Shared Zod schemas between client and server validation

### Infrastructure & Deployment

**Hosting:** Hetzner VPS + Cloudflare (ADR-10)

**Docker Compose Stack:**
```yaml
services:
  app:        # Next.js standalone + PM2
  postgres:   # PostgreSQL 16
  redis:      # Redis 7 (BullMQ + cache)
  bull-board: # Queue monitoring dashboard
```

**CI/CD Pipeline (GitHub Actions):**
```
Push to main:
  1. Lint (ESLint + tsc --noEmit)
  2. Test (Vitest unit + integration)
  3. Build (next build)
  4. SSH to Hetzner
  5. docker compose pull && docker compose up -d
  6. drizzle-kit migrate (apply pending migrations)
  7. Health check (curl /api/health)

Push to PR:
  1-3 only (no deploy)
```

**Environment Management:**
- `.env.local` for local dev (git-ignored)
- `@t3-oss/env-nextjs` validates all env vars at build time via Zod
- Production env vars: set on Hetzner via Docker Compose env_file
- Required vars: DATABASE_URL, REDIS_URL, NEXTAUTH_SECRET, NEXTAUTH_URL, GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET, MONOBANK_TOKEN, NP_API_KEY, TELEGRAM_BOT_TOKEN, RESEND_API_KEY, SENTRY_DSN, R2_ACCESS_KEY, R2_SECRET_KEY, R2_BUCKET_NAME

**Backup Strategy:**
- PostgreSQL: pg_dump daily via cron → Cloudflare R2 (30-day retention)
- Redis: RDB snapshots (built-in), non-critical (queue data regenerable)
- Application code: Git (GitHub)
- Images: Cloudflare R2 (managed, durable)

**Monitoring:** Sentry + Better Stack + pino (ADR-15)

### Decision Impact Analysis

**Implementation Sequence:**
1. Project scaffold (T3 + shadcn/ui + Docker Compose)
2. Database schema + Drizzle migrations
3. Auth (NextAuth + Google OAuth + RBAC)
4. Master Catalog (CRUD + seed data)
5. Seller listings (from Master Catalog)
6. Product cards (SSR + ISR)
7. Search + filters
8. Cart + checkout + Monobank payment
9. Order lifecycle + BullMQ jobs
10. НП integration (ТТН + tracking)
11. Notifications (Telegram + Email)
12. Reviews + Trust system
13. Disputes (simplified)
14. Admin panel
15. SEO (meta, sitemap, structured data)

**Cross-Component Dependencies:**
- Auth → required by everything behind login
- Master Catalog → required by Seller Listings → required by Product Cards
- BullMQ + Redis → required by Order lifecycle, Notifications, Image processing
- Monobank → required by Checkout → required by Order creation
- НП API → required by Checkout (delivery cost) + Order (ТТН)
- Trust System → depends on Reviews → depends on completed Orders

## Implementation Patterns & Consistency Rules

### Naming Patterns

**Database Naming (Drizzle):**

| Елемент | Convention | Приклад | Anti-pattern |
|---------|-----------|---------|-------------|
| Tables | snake_case, plural | `master_fragrances`, `seller_listings`, `order_events` | `MasterFragrance`, `sellerListing` |
| Columns | snake_case | `created_at`, `seller_id`, `is_verified` | `createdAt`, `sellerId` |
| Foreign keys | `{referenced_table_singular}_id` | `user_id`, `fragrance_id`, `order_id` | `fk_user`, `userId` |
| Indexes | `idx_{table}_{columns}` | `idx_listings_fragrance_id`, `idx_orders_status` | `listingsIndex` |
| Enums | snake_case, singular | `order_status`, `user_role`, `dispute_type` | `OrderStatus`, `orderStatuses` |
| Boolean columns | `is_` or `has_` prefix | `is_verified`, `is_active`, `has_decants` | `verified`, `active` |
| Timestamps | `_at` suffix | `created_at`, `updated_at`, `confirmed_at` | `createdDate`, `creation` |

**tRPC Router Naming:**

| Елемент | Convention | Приклад |
|---------|-----------|---------|
| Router names | camelCase, singular noun | `catalog`, `order`, `seller`, `review` |
| Query procedures | `get` + noun or `list` + plural | `catalog.getFragrance`, `order.listByBuyer` |
| Mutation procedures | verb + noun | `listing.create`, `order.confirm`, `dispute.open` |
| Input schemas | `{procedure}Input` | `createListingInput`, `confirmOrderInput` |
| Output types | inferred from Drizzle (don't define separately) | — |

**File Naming:**

| Елемент | Convention | Приклад |
|---------|-----------|---------|
| React components | PascalCase `.tsx` | `ProductCard.tsx`, `SellerBadge.tsx` |
| Component directories | kebab-case | `components/product/`, `components/checkout/` |
| Utilities/helpers | camelCase `.ts` | `formatPrice.ts`, `calculatePricePerMl.ts` |
| Drizzle schemas | camelCase `.ts` | `catalog.ts`, `orders.ts`, `users.ts` |
| tRPC routers | camelCase `.ts` | `catalog.ts`, `order.ts`, `seller.ts` |
| Server Actions | camelCase `.ts` | `toggleFavorite.ts`, `confirmOrder.ts` |
| Test files | co-located `*.test.ts` | `calculateRating.test.ts` |
| E2E tests | `tests/e2e/*.spec.ts` | `tests/e2e/checkout.spec.ts` |

**TypeScript Naming:**

| Елемент | Convention | Приклад | Anti-pattern |
|---------|-----------|---------|-------------|
| Types | PascalCase | `Order`, `SellerListing`, `DisputeType` | `IOrder`, `TOrder` |
| Interfaces | PascalCase (no `I` prefix) | `SearchFilters`, `CheckoutFormData` | `ISearchFilters` |
| Enums | PascalCase + PascalCase values | `OrderStatus.Confirmed` | `ORDER_STATUS.CONFIRMED` |
| Constants | SCREAMING_SNAKE_CASE | `MAX_UPLOAD_SIZE`, `SLA_CONFIRM_HOURS` | `maxUploadSize` |
| Functions | camelCase | `calculateBestOffer`, `formatPricePerMl` | `CalculateBestOffer` |
| Event names | dot.notation lowercase | `order.confirmed`, `review.created` | `OrderConfirmed`, `REVIEW_CREATED` |
| Zod schemas | camelCase + `Schema` suffix | `createListingSchema`, `checkoutFormSchema` | `CreateListingValidator` |

### Structure Patterns

**Test Organization:**

```
src/
├── server/
│   ├── services/
│   │   ├── order.ts
│   │   └── order.test.ts          # Unit tests co-located
│   └── api/routers/
│       ├── catalog.ts
│       └── catalog.test.ts        # Integration tests co-located
├── components/
│   ├── product/
│   │   ├── ProductCard.tsx
│   │   └── ProductCard.test.tsx   # Component tests co-located
tests/
├── e2e/                            # E2E tests separate
│   ├── checkout.spec.ts
│   └── seller-onboarding.spec.ts
├── fixtures/                       # Shared test data
│   └── fragrances.ts
└── helpers/                        # Test utilities
    └── db.ts                       # Test DB setup/teardown
```

**Server Module Organization:**

```
src/server/
├── db/
│   ├── schema/                    # Drizzle schemas by domain
│   │   ├── index.ts              # Re-exports all schemas
│   │   ├── catalog.ts            # master_fragrances, fragrance_notes
│   │   ├── listings.ts           # seller_listings, listing_images
│   │   ├── users.ts              # users, seller_profiles, seller_documents
│   │   ├── orders.ts             # orders, order_items, order_events
│   │   ├── payments.ts           # payments, payment_events
│   │   ├── reviews.ts            # reviews
│   │   ├── disputes.ts           # disputes, dispute_messages
│   │   └── notifications.ts      # notification_logs
│   ├── index.ts                  # DB connection (drizzle instance)
│   └── migrations/               # Drizzle Kit generated
├── api/routers/                   # tRPC routers
│   ├── _app.ts                   # Root router (merges all)
│   ├── catalog.ts
│   ├── listing.ts
│   ├── order.ts
│   ├── seller.ts
│   ├── review.ts
│   ├── dispute.ts
│   └── admin.ts
├── services/                      # Business logic (no framework deps)
│   ├── order.ts                  # Order state machine, SLA logic
│   ├── payment.ts                # Monobank integration, idempotency
│   ├── delivery.ts               # НП API wrapper
│   ├── notification.ts           # Template registry, channel routing
│   ├── trust.ts                  # Rating calculation, badge logic
│   ├── search.ts                 # Search abstraction layer
│   └── image.ts                  # Upload, process, store
├── jobs/                          # BullMQ job handlers
│   ├── queues.ts                 # Queue definitions
│   ├── workers.ts                # Worker setup
│   ├── orderSla.ts               # SLA enforcement
│   ├── notification.ts           # Notification dispatch
│   ├── imageProcess.ts           # Image resize + blur hash
│   ├── npTracking.ts             # НП status polling
│   └── stockRelease.ts           # Stock reservation timeout
├── events/                        # Internal event bus
│   ├── bus.ts                    # EventEmitter instance
│   ├── types.ts                  # Event type definitions
│   └── handlers.ts               # Event → BullMQ dispatchers
└── lib/                           # Server utilities
    ├── monobank.ts               # Monobank API client
    ├── novaposhta.ts             # НП API client
    ├── telegram.ts               # Telegram Bot client
    └── r2.ts                     # Cloudflare R2 client
```

### Format Patterns

**tRPC Response:**
- tRPC returns data or throws TRPCError. Never create custom wrappers.
- Success: data returned directly
- Error: `throw new TRPCError({ code: 'NOT_FOUND', message: '...' })`

**Server Action Response:**

```typescript
type ActionResult<T> =
  | { success: true; data: T }
  | { success: false; error: { code: string; message: string } }
```

**Date/Time:**
- DB: PostgreSQL `timestamptz` (UTC)
- API: ISO 8601 string (`2026-02-09T14:30:00.000Z`)
- UI: format via `Intl.DateTimeFormat('uk-UA')` on client
- Never store local time in DB

**Money/Price:**
- DB: `integer` (kopiykas). 2850 грн = `285000`
- API: `integer` (kopiykas)
- UI: format on display: `(price / 100).toLocaleString('uk-UA')` + " ₴"
- Never use `float`/`decimal` for money

**Slug/URL:**
- Format: `{brand}-{name}-{concentration}-{volume}` lowercase, kebab-case
- Example: `dior-sauvage-edp-100ml`
- Generated once at Master Catalog creation, immutable after

### Communication Patterns

**Internal Event Bus:**

```typescript
type AppEvents = {
  'order.created': { orderId: string; buyerId: string; sellerId: string }
  'order.confirmed': { orderId: string; sellerId: string }
  'order.shipped': { orderId: string; trackingNumber: string }
  'order.delivered': { orderId: string }
  'review.created': { reviewId: string; sellerId: string; rating: number }
  'dispute.opened': { disputeId: string; orderId: string; type: string }
  'seller.verified': { sellerId: string }
  'listing.created': { listingId: string; fragranceId: string }
  'listing.soldout': { listingId: string; fragranceId: string }
}
```

Always emit through typed bus, never raw EventEmitter.

**BullMQ Queue Naming:**

| Queue | Job types | Example job name |
|-------|-----------|-----------------|
| `notifications` | Email + Telegram dispatch | `buyer-order-confirmed`, `seller-new-order` |
| `orders` | SLA enforcement, auto-actions | `check-confirm-sla`, `check-ship-sla`, `auto-cancel` |
| `images` | Resize, blur hash | `process-listing-image`, `process-avatar` |
| `delivery` | НП tracking polling | `poll-np-tracking` |
| `inventory` | Stock release | `release-stock-reservation` |

### Process Patterns

**Loading States:**
- Skeleton components (shape-matched) for initial load — never spinner
- `isLoading` / `isPending` from tRPC React Query hooks
- Optimistic updates for: favorites toggle, cart add, order confirm
- Pessimistic updates for: payment, stock-dependent actions

**Error Recovery:**
- Client: Error boundary per route segment (`error.tsx` in Next.js App Router)
- Toast for recoverable (payment retry, network error)
- Full error page for fatal (500, auth failure)
- External API: retry via BullMQ (3 attempts, exponential backoff: 10s, 30s, 90s)
- Never show stack trace to user

**Auth Guard Pattern:**

```typescript
// tRPC: middleware-based
const protectedProcedure = t.procedure.use(isAuthenticated)
const sellerProcedure = t.procedure.use(isAuthenticated).use(isSeller)
const adminProcedure = t.procedure.use(isAuthenticated).use(isAdmin)
```

Pages: `middleware.ts` for route protection. Server Components: `auth()` from NextAuth.

**Import Order (enforce via ESLint):**

```typescript
// 1. React/Next.js
// 2. Third-party libraries
// 3. Internal — server (@/server/...)
// 4. Internal — components (@/components/...)
// 5. Internal — utils/types (@/lib/...)
```

**Tailwind:**
- `prettier-plugin-tailwindcss` for automatic class sorting
- `cn()` utility from shadcn/ui for conditional classes
- Never inline styles, only Tailwind classes

### Enforcement Guidelines

**All AI Agents MUST:**

1. Use snake_case for DB, camelCase for TypeScript, PascalCase for components
2. Store money as integer (kopiykas), dates as UTC timestamptz
3. Use typed event bus for inter-module communication
4. Co-locate tests next to source files (except E2E)
5. Never create API response wrappers for tRPC
6. Use `@/` import alias for all internal imports
7. Every Server Action returns `ActionResult<T>` type
8. Error handling via TRPCError codes, not custom exceptions
9. Slugs generated once, immutable after creation
10. Never `any` type — use `unknown` + type narrowing if needed

**Verification:**
- ESLint + TypeScript strict mode catch most violations
- `prettier-plugin-tailwindcss` for class ordering
- This document as review checklist

## Project Structure & Boundaries

### Requirements → Architecture Mapping

| FR Категорія | Routes (`src/app/`) | tRPC Router | Service | DB Schema | Components |
|---|---|---|---|---|---|
| **User Management & Auth** (FR1-6) | `(auth)/login`, `(auth)/register` | — (NextAuth) | — | `users.ts` | `components/auth/` |
| **Product Catalog & Discovery** (FR7-15) | `(public)/[slug]`, `(public)/catalog` | `catalog.ts` | `search.ts` | `catalog.ts`, `listings.ts` | `components/product/`, `components/search/` |
| **Shopping & Orders** (FR16-21) | `(buyer)/orders`, `(public)/checkout` | `order.ts` | `order.ts`, `payment.ts`, `delivery.ts` | `orders.ts`, `payments.ts` | `components/checkout/`, `components/order/` |
| **Seller Tools** (FR22-30) | `(seller)/dashboard`, `(seller)/listings`, `(seller)/orders` | `listing.ts`, `seller.ts` | `image.ts` | `listings.ts` | `components/seller/` |
| **Trust & Safety** (FR31-36) | `(buyer)/disputes` | `review.ts`, `dispute.ts` | `trust.ts` | `reviews.ts`, `disputes.ts` | `components/review/`, `components/dispute/` |
| **Platform Administration** (FR37-42) | `(admin)/` | `admin.ts` | — | — (queries across all) | `components/admin/` |
| **Notifications** (FR43-45) | — | — | `notification.ts` | `notifications.ts` | — (backend-only) |

### Complete Project Directory Structure

```
fragrance-app/
├── .github/
│   └── workflows/
│       ├── ci.yml                         # PR: lint → test → build
│       └── deploy.yml                     # main: ci + SSH deploy
├── .husky/
│   └── pre-commit                         # lint-staged
│
├── docker/
│   ├── Dockerfile                         # Next.js standalone build
│   ├── docker-compose.yml                 # Production: app + postgres + redis
│   ├── docker-compose.dev.yml             # Dev: postgres + redis only
│   └── .env.production.example            # Template for server env
│
├── drizzle/                               # Generated migrations (drizzle-kit)
│   └── meta/
│
├── public/
│   ├── fonts/                             # Playfair Display + Inter (next/font)
│   ├── images/
│   │   ├── logo.svg
│   │   ├── og-default.jpg                 # Default Open Graph image
│   │   └── placeholders/
│   │       ├── fragrance.svg              # Product placeholder
│   │       └── avatar.svg                 # User avatar placeholder
│   ├── favicon.ico
│   ├── robots.txt
│   └── sitemap.xml                        # Generated via route handler
│
├── emails/                                # React Email templates
│   ├── components/
│   │   ├── EmailLayout.tsx                # Shared layout
│   │   └── EmailButton.tsx                # Shared button
│   ├── order-confirmed.tsx
│   ├── order-shipped.tsx
│   ├── order-delivered.tsx
│   ├── review-request.tsx
│   ├── seller-verification-approved.tsx
│   ├── seller-verification-rejected.tsx
│   ├── dispute-opened.tsx
│   └── dispute-resolved.tsx
│
├── src/
│   ├── app/
│   │   ├── globals.css                    # Tailwind directives + custom properties
│   │   ├── layout.tsx                     # Root layout: fonts, metadata, providers
│   │   ├── not-found.tsx                  # 404 page
│   │   ├── error.tsx                      # Global error boundary
│   │   │
│   │   ├── (public)/                      # Public routes (SSR/ISR, SEO)
│   │   │   ├── layout.tsx                 # Public layout: header, footer, nav
│   │   │   ├── page.tsx                   # Homepage: featured, popular, new listings
│   │   │   ├── catalog/
│   │   │   │   ├── page.tsx               # Catalog: search + filters + grid (ISR)
│   │   │   │   └── loading.tsx            # Skeleton grid
│   │   │   ├── [slug]/
│   │   │   │   ├── page.tsx               # Product card page (ISR, structured data)
│   │   │   │   ├── loading.tsx            # Skeleton product card
│   │   │   │   └── opengraph-image.tsx    # Dynamic OG image
│   │   │   ├── seller/
│   │   │   │   └── [sellerId]/
│   │   │   │       └── page.tsx           # Seller public profile
│   │   │   ├── checkout/
│   │   │   │   ├── page.tsx               # Checkout flow (SSR)
│   │   │   │   └── success/
│   │   │   │       └── page.tsx           # Order confirmation
│   │   │   └── start-selling/
│   │   │       └── page.tsx               # Seller landing (SSG)
│   │   │
│   │   ├── (auth)/                        # Auth routes
│   │   │   ├── login/
│   │   │   │   └── page.tsx
│   │   │   ├── register/
│   │   │   │   ├── page.tsx               # Buyer registration
│   │   │   │   └── seller/
│   │   │   │       └── page.tsx           # Seller registration + docs upload
│   │   │   └── forgot-password/
│   │   │       └── page.tsx
│   │   │
│   │   ├── (buyer)/                       # Buyer dashboard (SPA, auth required)
│   │   │   ├── layout.tsx                 # Dashboard layout + sidebar
│   │   │   ├── orders/
│   │   │   │   ├── page.tsx               # Order list
│   │   │   │   └── [orderId]/
│   │   │   │       └── page.tsx           # Order detail + tracking
│   │   │   ├── favorites/
│   │   │   │   └── page.tsx               # Favorites list
│   │   │   ├── disputes/
│   │   │   │   ├── page.tsx               # Disputes list
│   │   │   │   └── [disputeId]/
│   │   │   │       └── page.tsx           # Dispute detail + messages
│   │   │   └── profile/
│   │   │       └── page.tsx               # Buyer profile settings
│   │   │
│   │   ├── (seller)/                      # Seller dashboard (SPA, seller role)
│   │   │   ├── layout.tsx                 # Seller layout + sidebar + stats header
│   │   │   ├── dashboard/
│   │   │   │   └── page.tsx               # Overview: stats, recent orders
│   │   │   ├── listings/
│   │   │   │   ├── page.tsx               # Listings list + actions
│   │   │   │   ├── new/
│   │   │   │   │   └── page.tsx           # Create listing (Master Catalog search)
│   │   │   │   └── [listingId]/
│   │   │   │       └── edit/
│   │   │   │           └── page.tsx       # Edit listing
│   │   │   ├── orders/
│   │   │   │   ├── page.tsx               # Seller order list
│   │   │   │   └── [orderId]/
│   │   │   │       └── page.tsx           # Order detail + confirm + ТТН
│   │   │   └── profile/
│   │   │       └── page.tsx               # Seller profile + documents
│   │   │
│   │   ├── (admin)/                       # Admin panel (SPA, admin role)
│   │   │   ├── layout.tsx                 # Admin layout + nav
│   │   │   ├── dashboard/
│   │   │   │   └── page.tsx               # Platform stats
│   │   │   ├── verification/
│   │   │   │   ├── page.tsx               # Verification queue
│   │   │   │   └── [requestId]/
│   │   │   │       └── page.tsx           # Verification detail
│   │   │   ├── disputes/
│   │   │   │   ├── page.tsx               # Dispute queue
│   │   │   │   └── [disputeId]/
│   │   │   │       └── page.tsx           # Dispute mediation
│   │   │   ├── catalog/
│   │   │   │   ├── page.tsx               # Master catalog management
│   │   │   │   ├── new/
│   │   │   │   │   └── page.tsx           # Add fragrance
│   │   │   │   ├── requests/
│   │   │   │   │   └── page.tsx           # New fragrance requests
│   │   │   │   └── [fragranceId]/
│   │   │   │       └── edit/
│   │   │   │           └── page.tsx       # Edit fragrance
│   │   │   ├── reviews/
│   │   │   │   └── page.tsx               # Flagged reviews
│   │   │   └── sellers/
│   │   │       ├── page.tsx               # Seller list + health
│   │   │       └── [sellerId]/
│   │   │           └── page.tsx           # Seller detail + actions
│   │   │
│   │   └── api/
│   │       ├── trpc/
│   │       │   └── [trpc]/
│   │       │       └── route.ts           # tRPC HTTP handler
│   │       ├── auth/
│   │       │   └── [...nextauth]/
│   │       │       └── route.ts           # NextAuth route handler
│   │       ├── webhooks/
│   │       │   ├── monobank/
│   │       │   │   └── route.ts           # Payment callback
│   │       │   └── novaposhta/
│   │       │       └── route.ts           # Delivery status webhook
│   │       ├── upload/
│   │       │   └── route.ts               # Image upload → R2
│   │       ├── sitemap.xml/
│   │       │   └── route.ts               # Dynamic sitemap
│   │       └── health/
│   │           └── route.ts               # Health check endpoint
│   │
│   ├── server/
│   │   ├── auth.ts                        # NextAuth config + providers + callbacks
│   │   ├── db/
│   │   │   ├── index.ts                   # Drizzle instance + connection
│   │   │   ├── schema/
│   │   │   │   ├── index.ts               # Re-export all schemas
│   │   │   │   ├── catalog.ts             # master_fragrances, fragrance_notes, fragrance_requests
│   │   │   │   ├── listings.ts            # seller_listings, listing_images
│   │   │   │   ├── users.ts              # users, accounts, sessions, seller_profiles, seller_documents
│   │   │   │   ├── orders.ts             # orders, order_items, order_events
│   │   │   │   ├── payments.ts           # payments, payment_events
│   │   │   │   ├── reviews.ts            # reviews
│   │   │   │   ├── disputes.ts           # disputes, dispute_messages, dispute_evidence
│   │   │   │   └── notifications.ts      # notification_logs
│   │   │   ├── migrations/               # Drizzle Kit generated
│   │   │   └── seed/
│   │   │       ├── index.ts              # Seed runner
│   │   │       ├── fragrances.ts         # Master catalog seed (top-500)
│   │   │       └── admin.ts              # Initial admin user
│   │   │
│   │   ├── api/
│   │   │   ├── root.ts                   # Root router (merges all)
│   │   │   ├── trpc.ts                   # tRPC context + procedures (public/protected/seller/admin)
│   │   │   └── routers/
│   │   │       ├── catalog.ts            # FR7-15: search, filters, product card, favorites
│   │   │       ├── listing.ts            # FR22-25, FR30: seller listing CRUD, images
│   │   │       ├── order.ts              # FR16-21: cart, checkout, order lifecycle, tracking
│   │   │       ├── seller.ts             # FR26-29: seller orders, stats, profile
│   │   │       ├── review.ts             # FR31-33: create review, seller rating
│   │   │       ├── dispute.ts            # FR34-36: open/respond/track disputes
│   │   │       └── admin.ts             # FR37-42: verification, moderation, catalog mgmt
│   │   │
│   │   ├── services/
│   │   │   ├── order.ts                  # Order state machine, SLA validation
│   │   │   ├── payment.ts               # Monobank integration, idempotent payments
│   │   │   ├── delivery.ts              # НП API: ТТН creation, tracking, cost calc
│   │   │   ├── notification.ts          # Template registry, channel routing (email + telegram)
│   │   │   ├── trust.ts                 # Rating calculation, badge logic, trust triggers
│   │   │   ├── search.ts               # PostgreSQL FTS abstraction
│   │   │   └── image.ts                # Upload validation, sharp processing, R2 storage
│   │   │
│   │   ├── jobs/
│   │   │   ├── queues.ts                # BullMQ queue definitions
│   │   │   ├── workers.ts              # Worker registrations
│   │   │   ├── orderSla.ts             # SLA enforcement: confirm 24h, ship 48h
│   │   │   ├── notification.ts         # Email/Telegram dispatch
│   │   │   ├── imageProcess.ts         # Resize + blur hash generation
│   │   │   ├── npTracking.ts           # НП status polling (cron)
│   │   │   └── stockRelease.ts         # Stock reservation timeout (15 min)
│   │   │
│   │   ├── events/
│   │   │   ├── bus.ts                   # Typed EventEmitter instance
│   │   │   ├── types.ts                # AppEvents type definition
│   │   │   └── handlers.ts             # Event → BullMQ job dispatchers
│   │   │
│   │   └── lib/
│   │       ├── monobank.ts             # Monobank API client
│   │       ├── novaposhta.ts           # НП API client
│   │       ├── telegram.ts             # Telegram Bot API client
│   │       ├── r2.ts                   # Cloudflare R2 client (S3-compatible)
│   │       ├── resend.ts              # Resend email client
│   │       └── redis.ts              # ioredis connection instance
│   │
│   ├── trpc/
│   │   ├── react.tsx                    # tRPC React client provider
│   │   ├── server.ts                   # tRPC server caller (for RSC)
│   │   └── query-client.ts            # React Query client config
│   │
│   ├── components/
│   │   ├── ui/                          # shadcn/ui components (generated)
│   │   │   ├── button.tsx
│   │   │   ├── input.tsx
│   │   │   ├── dialog.tsx
│   │   │   ├── sheet.tsx
│   │   │   ├── select.tsx
│   │   │   ├── toast.tsx
│   │   │   ├── avatar.tsx
│   │   │   ├── badge.tsx
│   │   │   ├── card.tsx
│   │   │   ├── tabs.tsx
│   │   │   ├── accordion.tsx
│   │   │   ├── skeleton.tsx
│   │   │   ├── tooltip.tsx
│   │   │   ├── separator.tsx
│   │   │   ├── scroll-area.tsx
│   │   │   ├── radio-group.tsx
│   │   │   ├── carousel.tsx
│   │   │   └── dropdown-menu.tsx
│   │   │
│   │   ├── layout/
│   │   │   ├── Header.tsx               # Logo, nav, search, auth button
│   │   │   ├── Footer.tsx               # Links, legal, contacts
│   │   │   ├── MobileNav.tsx            # Sheet-based mobile nav
│   │   │   ├── DashboardSidebar.tsx     # Shared buyer/seller sidebar
│   │   │   └── AdminSidebar.tsx         # Admin navigation
│   │   │
│   │   ├── product/
│   │   │   ├── ProductCard.tsx          # Main product card component
│   │   │   ├── ProductCardSkeleton.tsx  # Loading placeholder
│   │   │   ├── ProductGrid.tsx          # Responsive grid layout
│   │   │   ├── SellerBadge.tsx          # Verified badge + rating
│   │   │   ├── SellerOfferList.tsx      # "Also sold by" block
│   │   │   ├── PriceDisplay.tsx         # Price formatting (kopiykas → ₴)
│   │   │   ├── NotesPyramid.tsx         # Top/heart/base notes (lazy loaded)
│   │   │   ├── FragranceMetadata.tsx    # Perfumer, year, concentration
│   │   │   └── VolumeSelect.tsx         # Volume/type selector
│   │   │
│   │   ├── search/
│   │   │   ├── SearchBar.tsx            # Autocomplete search input
│   │   │   ├── SearchFilters.tsx        # Brand, price, gender, type filters
│   │   │   ├── SearchSort.tsx           # Sort dropdown
│   │   │   └── ActiveFilters.tsx        # Active filter chips
│   │   │
│   │   ├── checkout/
│   │   │   ├── CartDrawer.tsx           # Sheet-based cart
│   │   │   ├── CartItem.tsx             # Cart line item
│   │   │   ├── CheckoutForm.tsx         # Address + delivery + payment
│   │   │   ├── NPAutocomplete.tsx       # НП department autocomplete
│   │   │   ├── DeliveryCost.tsx         # Delivery cost display
│   │   │   └── OrderSummary.tsx         # Order total + breakdown
│   │   │
│   │   ├── order/
│   │   │   ├── OrderCard.tsx            # Order summary card
│   │   │   ├── OrderStatusBadge.tsx     # Status badge (colored)
│   │   │   ├── OrderTimeline.tsx        # Event timeline
│   │   │   └── TrackingInfo.tsx         # НП tracking display
│   │   │
│   │   ├── review/
│   │   │   ├── ReviewForm.tsx           # Star rating + text
│   │   │   ├── ReviewList.tsx           # Reviews list with pagination
│   │   │   ├── ReviewCard.tsx           # Single review
│   │   │   └── StarRating.tsx           # Star display (read/write)
│   │   │
│   │   ├── dispute/
│   │   │   ├── DisputeForm.tsx          # Open dispute (type + description + photos)
│   │   │   ├── DisputeTimeline.tsx      # Dispute progress
│   │   │   └── DisputeMessage.tsx       # Message in dispute thread
│   │   │
│   │   ├── seller/
│   │   │   ├── ListingForm.tsx          # Create/edit listing (Master Catalog search)
│   │   │   ├── ListingCard.tsx          # Seller listing card
│   │   │   ├── DecantForm.tsx           # Decant-specific fields
│   │   │   ├── OrderActionBar.tsx       # Confirm/reject/ТТН buttons
│   │   │   ├── TTNGenerator.tsx         # НП ТТН creation form
│   │   │   ├── SalesStats.tsx           # Basic sales statistics
│   │   │   └── ImageUploader.tsx        # Multi-image upload with preview
│   │   │
│   │   ├── admin/
│   │   │   ├── VerificationCard.tsx     # Seller verification card + actions
│   │   │   ├── DisputeMediation.tsx     # Dispute mediation panel
│   │   │   ├── CatalogForm.tsx          # Master catalog CRUD form
│   │   │   ├── ReviewModeration.tsx     # Review moderation actions
│   │   │   ├── SellerHealth.tsx         # Seller health indicators
│   │   │   └── PlatformStats.tsx        # GMV, orders, users charts
│   │   │
│   │   └── auth/
│   │       ├── LoginForm.tsx            # Email/password + Google OAuth
│   │       ├── RegisterForm.tsx         # Buyer registration
│   │       ├── SellerRegisterForm.tsx   # Seller registration + docs
│   │       └── ForgotPasswordForm.tsx   # Password recovery
│   │
│   ├── lib/
│   │   ├── utils.ts                     # cn(), general utilities
│   │   ├── formatPrice.ts              # kopiykas → "2 850 ₴"
│   │   ├── formatDate.ts              # Intl.DateTimeFormat('uk-UA')
│   │   ├── calculatePricePerMl.ts     # Price-per-ml comparison
│   │   ├── generateSlug.ts           # Brand-name-concentration-volume
│   │   ├── constants.ts              # SLA hours, max upload size, roles
│   │   └── validators.ts            # Shared Zod schemas (client + server)
│   │
│   ├── hooks/
│   │   ├── useCart.ts                 # Zustand cart store hook
│   │   ├── useDebounce.ts            # Search debounce
│   │   └── useMediaQuery.ts          # Responsive breakpoints
│   │
│   ├── stores/
│   │   └── cart.ts                    # Zustand store definition
│   │
│   ├── types/
│   │   └── index.ts                   # Shared TypeScript types (beyond Drizzle inference)
│   │
│   ├── env.ts                         # @t3-oss/env-nextjs validation
│   └── middleware.ts                  # NextAuth + RBAC route protection + rate limiting
│
├── tests/
│   ├── e2e/
│   │   ├── checkout.spec.ts           # Full checkout flow
│   │   ├── seller-onboarding.spec.ts  # Seller registration → first listing
│   │   ├── search.spec.ts            # Search + filter flow
│   │   └── dispute.spec.ts           # Open dispute flow
│   ├── fixtures/
│   │   ├── fragrances.ts             # Test fragrance data
│   │   ├── users.ts                  # Test user fixtures
│   │   └── orders.ts                 # Test order data
│   └── helpers/
│       ├── db.ts                     # Test DB setup/teardown
│       └── auth.ts                   # Test auth session mock
│
├── scripts/
│   ├── seed.ts                        # Run DB seed
│   ├── migrate.ts                    # Run migrations
│   └── backup.sh                     # PostgreSQL backup → R2
│
├── .env.example                       # All required env vars (documented)
├── .env.local                         # Local dev (git-ignored)
├── .eslintrc.cjs                      # ESLint config (T3 defaults + import order)
├── .prettierrc                        # Prettier + tailwindcss plugin
├── .gitignore
├── components.json                    # shadcn/ui config
├── drizzle.config.ts                  # Drizzle Kit config
├── next.config.ts                     # Next.js config (standalone, images, headers)
├── postcss.config.js
├── tailwind.config.ts                 # Custom theme (Sage Modern palette, fonts)
├── tsconfig.json                      # TypeScript strict + paths
├── vitest.config.ts                   # Vitest config
├── playwright.config.ts              # Playwright config
├── package.json
├── pnpm-lock.yaml
└── README.md
```

### Architectural Boundaries

**API Boundaries:**

| Boundary | Входи | Виходи | Auth |
|---|---|---|---|
| **tRPC** (`/api/trpc/`) | Client components, RSC prefetch | Type-safe JSON | NextAuth session |
| **Server Actions** | Form submissions | `ActionResult<T>` | NextAuth `auth()` |
| **REST Webhooks** (`/api/webhooks/`) | Monobank, НП | 200 OK / error | Signature verification |
| **Upload** (`/api/upload/`) | Multipart form | `{ url: string }` | Authenticated user |
| **Public pages** (ISR) | Browser, Googlebot | HTML (SSR/ISR) | None |

**Component Boundaries:**

```
┌──────────────────────────────────────────────────────────┐
│                        Next.js App                        │
│  ┌────────────────────┐  ┌─────────────────────────────┐ │
│  │  RSC (Server)       │  │  Client Components          │ │
│  │  - Product pages    │  │  - Checkout form            │ │
│  │  - Catalog (ISR)    │  │  - Seller dashboard         │ │
│  │  - Seller profiles  │  │  - Admin panel              │ │
│  │                     │  │  - Search (interactive)      │ │
│  │  ↓ prefetch         │  │  ↓ tRPC + React Query       │ │
│  └────────┬───────────┘  └─────────┬───────────────────┘ │
│           │                        │                      │
│  ┌────────▼────────────────────────▼───────────────────┐ │
│  │              tRPC Router Layer                        │ │
│  │  protectedProcedure / sellerProcedure / adminProcedure│ │
│  └──────────────────────┬───────────────────────────────┘ │
│                          │                                 │
│  ┌──────────────────────▼───────────────────────────────┐ │
│  │              Services Layer (business logic)           │ │
│  │  order.ts, payment.ts, delivery.ts, trust.ts, ...     │ │
│  └──────┬───────────┬───────────────┬───────────────────┘ │
│         │           │               │                      │
│  ┌──────▼──┐ ┌──────▼────┐  ┌──────▼───────┐             │
│  │ Drizzle │ │ Event Bus │  │ External APIs │             │
│  │ (PG)    │ │ → BullMQ  │  │ (Mono/НП/TG) │             │
│  └─────────┘ └───────────┘  └──────────────┘             │
└──────────────────────────────────────────────────────────┘
```

**Data Boundaries:**

| Домен | Tables | Owner (write) | Readers |
|---|---|---|---|
| **Catalog** | `master_fragrances`, `fragrance_notes`, `fragrance_requests` | admin router | catalog router (public) |
| **Listings** | `seller_listings`, `listing_images` | listing router (seller) | catalog router (public), admin |
| **Users** | `users`, `accounts`, `sessions`, `seller_profiles`, `seller_documents` | auth (NextAuth), seller router | All (session), admin |
| **Orders** | `orders`, `order_items`, `order_events` | order router, order service | buyer, seller, admin |
| **Payments** | `payments`, `payment_events` | payment service, webhook | order service, admin |
| **Reviews** | `reviews` | review router (buyer) | catalog (public), trust service, admin |
| **Disputes** | `disputes`, `dispute_messages`, `dispute_evidence` | dispute router | buyer, seller, admin |
| **Notifications** | `notification_logs` | notification service | admin (audit) |

**Service Dependency Rules:**

```
order.ts       → payment.ts, delivery.ts (через event bus)
payment.ts     → monobank.ts (direct), event bus (emit)
delivery.ts    → novaposhta.ts (direct)
notification.ts → resend.ts, telegram.ts (direct)
trust.ts       → reviews (read), event bus (listen)
search.ts      → catalog + listings (read)
image.ts       → r2.ts, sharp (direct)
```

Заборона: Services НІКОЛИ не імпортують tRPC routers. Потік: Routers → Services → DB/External.

### Integration Points

**External Integrations:**

| Сервіс | Client | Trigger | Fallback |
|---|---|---|---|
| **Monobank Acquiring** | `src/server/lib/monobank.ts` | Checkout → create invoice; Webhook → payment status | Retry 3x, manual reconciliation |
| **Нова Пошта API** | `src/server/lib/novaposhta.ts` | ТТН creation, department search, cost calc, tracking | Manual ТТН input, cached departments (Redis 24h) |
| **Telegram Bot API** | `src/server/lib/telegram.ts` | BullMQ notification job → send message | Email fallback (Resend) |
| **Resend** | `src/server/lib/resend.ts` | BullMQ notification job → send email | BullMQ retry queue (3x backoff) |
| **Cloudflare R2** | `src/server/lib/r2.ts` | Image upload → process → store | Upload retry, serve placeholder |
| **Sentry** | `@sentry/nextjs` (auto) | Uncaught errors, custom captures | pino logs (Better Stack) |

**Internal Data Flow:**

```
User Action → tRPC/Server Action → Service → DB Write
                                       ↓
                                  Event Bus emit
                                       ↓
                              Event Handler → BullMQ Job
                                       ↓
                              Worker → External API (Telegram/Email/НП)
                                       ↓
                              notification_logs (audit trail)
```

### Development Workflow

**Local Development:**

```bash
docker compose -f docker/docker-compose.dev.yml up -d  # PostgreSQL + Redis
pnpm dev                                                # Next.js + Turbopack
pnpm db:push                                            # Apply schema changes
pnpm db:seed                                            # Seed master catalog
pnpm db:studio                                          # Drizzle Studio GUI
```

**package.json Scripts:**

```json
{
  "dev": "next dev --turbopack",
  "build": "next build",
  "start": "next start",
  "lint": "next lint && tsc --noEmit",
  "test": "vitest",
  "test:e2e": "playwright test",
  "db:push": "drizzle-kit push",
  "db:generate": "drizzle-kit generate",
  "db:migrate": "drizzle-kit migrate",
  "db:seed": "tsx scripts/seed.ts",
  "db:studio": "drizzle-kit studio",
  "email:dev": "email dev"
}
```

**Build & Deploy Pipeline:**

```
Push to main → GitHub Actions:
  1. Lint (ESLint + tsc --noEmit)
  2. Test (Vitest unit + integration)
  3. Build (next build standalone)
  4. SSH to Hetzner
  5. docker compose pull && docker compose up -d
  6. drizzle-kit migrate
  7. Health check (curl /api/health)
```

## Architecture Validation Results

### Coherence Validation

**Decision Compatibility:**

| Зв'язка | Статус |
|---|---|
| Next.js 15 + tRPC + Drizzle + NextAuth (T3 stack) | OK |
| Tailwind CSS + shadcn/ui + App Router | OK |
| PostgreSQL 16 + Drizzle ORM + pg_trgm | OK |
| BullMQ + Redis 7 (ioredis) | OK |
| NextAuth v5 + Drizzle adapter + PG sessions | OK |
| Cloudflare R2 + sharp + next/image | OK |
| Resend + React Email | OK |
| Zustand (client state) + React Query (server state) | OK |
| Server Actions + tRPC (hybrid, use cases розмежовані) | OK |
| Docker Compose + PM2 (PM2 inside container) | OK |
| Sentry + pino + Better Stack | OK |

Суперечностей не виявлено. Всі технології сумісні.

**Pattern Consistency:**
- Naming: snake_case (DB) → camelCase (TS) → PascalCase (components) — послідовно через всі шари
- Service flow: Routers → Services → DB/External — жодних зворотних залежностей
- Event bus: emit → handler → BullMQ — єдиний шлях для async communication
- Response format: tRPC (data/throw) vs Server Actions (`ActionResult<T>`) — чітко розмежовано

**Structure Alignment:**
- Route groups `(public)`, `(auth)`, `(buyer)`, `(seller)`, `(admin)` точно відповідають RBAC ролям
- Services layer не імпортує роутери — boundary respected
- Test co-location + E2E separation відповідає визначеним patterns

### Requirements Coverage Validation

**Functional Requirements: 45/45 покрито**

| FR | Опис | Архітектурна підтримка |
|---|---|---|
| FR1 | Guest browsing | `(public)/*` RSC + ISR |
| FR2 | Buyer register (email/Google) | `(auth)/register`, NextAuth |
| FR3 | Seller register (phone/FOP) | `(auth)/register/seller` |
| FR4 | Document upload | `api/upload`, R2, image service |
| FR5 | Verified badge | `SellerBadge.tsx`, trust service |
| FR6 | Password recovery | `(auth)/forgot-password`, NextAuth |
| FR7 | Master Catalog CRUD | `(admin)/catalog`, admin router |
| FR8 | Search + autocomplete | `SearchBar.tsx`, PG FTS + pg_trgm |
| FR9 | Filters | `SearchFilters.tsx`, URL params |
| FR10 | Sorting | `SearchSort.tsx`, catalog router |
| FR11 | Product card display | `(public)/[slug]`, ProductCard |
| FR12 | "Also sold by" | `SellerOfferList.tsx` |
| FR13 | Favorites | catalog router, `(buyer)/favorites` |
| FR14 | New fragrance request | `fragrance_requests` table, admin |
| FR15 | SEO | ISR, `opengraph-image.tsx`, sitemap |
| FR16 | Cart + order | CartDrawer, checkout, order router |
| FR17 | Monobank payment | payment service, monobank.ts, webhook |
| FR18 | НП autocomplete | `NPAutocomplete.tsx`, novaposhta.ts |
| FR19 | Delivery cost | `DeliveryCost.tsx`, delivery service |
| FR20 | Buyer order list | `(buyer)/orders` |
| FR21 | Order tracking | `TrackingInfo.tsx`, npTracking job |
| FR22-25 | Seller listing CRUD + decants + used | ListingForm, DecantForm, listing router |
| FR26-27 | Seller order management | `(seller)/orders`, OrderActionBar |
| FR28 | ТТН creation | TTNGenerator, delivery service |
| FR29 | Sales stats | SalesStats.tsx, seller router |
| FR30 | Photo upload | ImageUploader, image service, R2 |
| FR31-32 | Reviews + rating | ReviewForm, StarRating, trust service |
| FR33 | FOP display | Seller profile page |
| FR34-36 | Dispute system | DisputeForm, DisputeTimeline, dispute router |
| FR37-42 | Admin operations | `(admin)/*`, admin router |
| FR43 | Telegram notifications | telegram.ts, BullMQ notification queue |
| FR44-45 | Email notifications | Resend, React Email templates, BullMQ |

**Non-Functional Requirements: 33/33 покрито**

| NFR Group | Архітектурна підтримка |
|---|---|
| Performance (NFR1-7) | RSC + ISR + CDN (LCP), React Query (INP), skeleton loading (CLS), Hetzner UA (TTFB), PG optimized queries (API p95), Sentry (errors), VPS 4GB (200 concurrent) |
| Security (NFR8-15) | pgcrypto PII encryption, Cloudflare HTTPS, Monobank PCI, consent checkbox, NextAuth bcrypt, DB sessions + TTL, RBAC middleware, rate limiter |
| Scalability (NFR16-19) | Modular Monolith extractable, PG FTS sufficient to 15K, BullMQ scales, Cloudflare CDN auto-resize |
| Accessibility (NFR20-24) | shadcn/ui Radix primitives, semantic HTML, keyboard nav, 4.5:1 contrast, form labels |
| Integration (NFR25-29) | Monobank retry, НП fallback manual ТТН, Telegram → email fallback, Google → email/pwd, Resend retry queue |
| Reliability (NFR30-33) | PM2 auto-restart, health check, pg_dump → R2 daily, PG transactions |

### Implementation Readiness Validation

| Критерій | Статус |
|---|---|
| Версії технологій задокументовані | OK |
| Команда ініціалізації чітка (4 кроки) | OK |
| Naming conventions вичерпні (4 категорії + anti-patterns) | OK |
| File structure повна (~120 файлів/директорій) | OK |
| API contracts визначені (tRPC typed, SA typed, webhooks) | OK |
| Data boundaries чіткі (8 доменів, owner/reader) | OK |
| Service dependency rules explicit | OK |
| Error handling patterns complete | OK |
| Auth guard patterns (4 рівні) | OK |
| Event flow documented (types, bus, handlers, queues) | OK |
| Development workflow defined (local, CI/CD, deploy) | OK |
| AI agent enforcement rules (10 правил) | OK |

### Gap Analysis Results

**Critical Gaps:** Немає

**Important Gaps (не блокують імплементацію):**

| Gap | Рекомендація | Де вирішити |
|---|---|---|
| DB column-level schema | Конкретні columns при створенні Drizzle schemas | Epic/Story рівень |
| SMS verification provider | Twilio Verify або Vonage, конфігурується через env var | Deferred decision |
| Stock locking mechanism | `SELECT ... FOR UPDATE` в Drizzle transaction, 15 хв timeout через BullMQ delayed job | Order implementation story |
| Bull Board auth | Захист через `(admin)` layout або окремий auth middleware | Infrastructure story |

**Nice-to-Have (для майбутнього покращення):**
- Database ER diagram (візуалізація зв'язків між 8+ доменами)
- Detailed Monobank payment flow sequence diagram
- Cache invalidation matrix (event → cache pairs)
- Middleware chain diagram (rate limit → auth → RBAC → handler)

### Architecture Completeness Checklist

**Requirements Analysis:**
- [x] Project context thoroughly analyzed (15 ADR + Graph of Thoughts)
- [x] Scale and complexity assessed (medium-high, 12-15 components)
- [x] Technical constraints identified (WebView, solo dev, budget, UA market)
- [x] Cross-cutting concerns mapped (13 concerns)

**Architectural Decisions:**
- [x] Critical technology stack decisions (15 ADRs with versions)
- [x] Starter template selected with rationale (create-t3-app)
- [x] Additional core decisions documented (12 decisions D1-D12)
- [x] Deferred decisions explicit (5 post-MVP)
- [x] Integration patterns defined (tRPC/SA/REST/webhook)
- [x] Performance considerations addressed (3-tier caching, ISR, CDN)

**Implementation Patterns:**
- [x] Naming conventions established (DB, tRPC, files, TypeScript)
- [x] Structure patterns defined (test org, module org)
- [x] Format patterns specified (response, date, money, slug)
- [x] Communication patterns specified (event bus, BullMQ queues)
- [x] Process patterns documented (loading, error, auth, imports, Tailwind)
- [x] Enforcement guidelines for AI agents (10 rules)

**Project Structure:**
- [x] Complete directory structure (~120 files/directories)
- [x] Component boundaries established (RSC/Client/tRPC/Services/DB)
- [x] Data boundaries defined (8 domains, owner/reader mapping)
- [x] Requirements mapped to structure (45 FR → specific files)
- [x] External integrations documented with fallbacks (6 services)
- [x] Development workflow defined (local dev, CI/CD, deploy)

**Validation:**
- [x] 45/45 Functional Requirements architecturally supported
- [x] 33/33 Non-Functional Requirements architecturally supported
- [x] All technology decisions compatible (no conflicts)
- [x] Patterns consistent across all layers
- [x] No critical gaps identified

### Architecture Readiness Assessment

**Overall Status: READY FOR IMPLEMENTATION**

**Confidence Level: HIGH**

**Key Strengths:**
- Type safety end-to-end (TypeScript + tRPC + Drizzle + Zod)
- Clear separation of concerns (Routers → Services → DB/External)
- Comprehensive patterns prevent AI agent conflicts
- All 78 requirements (45 FR + 33 NFR) have explicit architectural support
- Proven technology stack (T3) reduces integration risk
- Fallbacks defined for all external dependencies

**Areas for Future Enhancement:**
- Database ER diagram for visual reference
- Detailed payment flow sequence diagram
- Cache invalidation matrix
- i18n, dark mode, PWA — deferred post-MVP

### Implementation Handoff

**AI Agent Guidelines:**
1. Follow all architectural decisions exactly as documented
2. Use implementation patterns consistently across all components
3. Respect project structure and boundaries (Routers → Services → DB)
4. Refer to this document for all architectural questions
5. Follow enforcement guidelines (10 rules in Implementation Patterns)
6. Never create files outside the defined project structure without explicit approval

**First Implementation Priority:**

```bash
# 1. Scaffold T3 app
npm create t3-app@latest fragrance-app
# Options: TypeScript, tRPC, NextAuth, Drizzle, Tailwind, App Router

# 2. Add shadcn/ui
cd fragrance-app && npx shadcn@latest init

# 3. Add core shadcn components
npx shadcn@latest add button input dialog sheet select toast avatar badge card tabs accordion skeleton tooltip separator scroll-area radio-group carousel dropdown-menu

# 4. Add additional dependencies
npm install bullmq ioredis resend @react-email/components sharp pino pino-pretty @sentry/nextjs

# 5. Docker Compose for dev infrastructure
# Create docker/docker-compose.dev.yml with PostgreSQL + Redis
```

**Implementation Sequence:**
1. Project scaffold (T3 + shadcn/ui + Docker Compose)
2. Database schema + Drizzle migrations
3. Auth (NextAuth + Google OAuth + RBAC)
4. Master Catalog (CRUD + seed data)
5. Seller listings (from Master Catalog)
6. Product cards (SSR + ISR)
7. Search + filters
8. Cart + checkout + Monobank payment
9. Order lifecycle + BullMQ jobs
10. НП integration (ТТН + tracking)
11. Notifications (Telegram + Email)
12. Reviews + Trust system
13. Disputes (simplified)
14. Admin panel
15. SEO (meta, sitemap, structured data)
