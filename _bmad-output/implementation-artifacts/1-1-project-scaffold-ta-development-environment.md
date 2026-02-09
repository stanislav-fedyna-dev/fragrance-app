# Story 1.1: Project Scaffold та Development Environment

Status: done

## Story

As a **developer**,
I want a fully configured project with all core tools and dev infrastructure,
so that I can start building features on a solid, consistent foundation.

## Acceptance Criteria

1. **T3 Scaffold** — Working Next.js 15 project created via `create-t3-app` with TypeScript, tRPC, NextAuth, Drizzle, Tailwind, App Router. `pnpm dev` starts with Turbopack without errors.

2. **shadcn/ui Init** — `npx shadcn@latest init` completed. Core components added: button, input, dialog, sheet, select, sonner (replaces deprecated toast), avatar, badge, card, tabs, accordion, skeleton, tooltip, separator, scroll-area, radio-group, carousel, dropdown-menu. All available in `src/components/ui/`.

3. **Docker Compose Dev** — `docker/docker-compose.dev.yml` created with PostgreSQL 16 and Redis 7. `docker compose -f docker/docker-compose.dev.yml up -d` starts both services. App connects to both successfully.

4. **Additional Dependencies** — Installed without version conflicts: bullmq, ioredis, resend, @react-email/components, sharp, pino, pino-pretty, @sentry/nextjs.

5. **Environment Validation** — `.env.example` with all required vars documented. `src/env.js` validates via `@t3-oss/env-nextjs` + Zod. Build fails if required vars missing.

6. **Design System Tokens** — `tailwind.config.ts` configured with Sage Modern palette, Playfair Display + Inter fonts (via next/font), spacing scale, border-radius. CSS custom properties in `globals.css`.

7. **Project Structure** — Directories created per Architecture spec: `src/server/db/schema/`, `src/server/services/`, `src/server/jobs/`, `src/server/events/`, `src/server/lib/`, `src/components/{ui,layout,product,checkout,seller,admin,auth,search,order,review,dispute}/`, `emails/`, `docker/`, `scripts/`, `tests/`.

## Tasks / Subtasks

- [x] **Task 1: T3 Scaffold** (AC: #1)
  - [x] Run `pnpm create t3-app@latest fragrance-app` with options: TypeScript, tRPC, NextAuth, Drizzle, Tailwind, App Router, pnpm
  - [x] Verify `pnpm dev` starts without errors (Turbopack)
  - [x] Verify tRPC, NextAuth, Drizzle configs exist and are wired

- [x] **Task 2: shadcn/ui Setup** (AC: #2)
  - [x] Run `npx shadcn@latest init` (New York style, Zinc base — will override colors in Task 6)
  - [x] Add all 18 core components in one batch: `npx shadcn@latest add button input dialog sheet select toast avatar badge card tabs accordion skeleton tooltip separator scroll-area radio-group carousel dropdown-menu`
  - [x] Verify `src/components/ui/` contains all component files
  - [x] Verify `lib/utils.ts` has `cn()` utility

- [x] **Task 3: Docker Compose Dev Infrastructure** (AC: #3)
  - [x] Create `docker/docker-compose.dev.yml`:
    - PostgreSQL 16: port 5432, volume for persistence, `POSTGRES_DB=fragrance_dev`, `POSTGRES_USER=postgres`, `POSTGRES_PASSWORD=postgres`
    - Redis 7: port 6379, no auth for dev
  - [x] Add `.dockerignore`
  - [x] Test: `docker compose -f docker/docker-compose.dev.yml up -d` starts both
  - [x] Configure Drizzle `DATABASE_URL=postgresql://postgres:postgres@localhost:5432/fragrance_dev`
  - [x] Verify Redis connection via ioredis

- [x] **Task 4: Additional Dependencies** (AC: #4)
  - [x] `pnpm add bullmq ioredis resend @react-email/components sharp pino pino-pretty @sentry/nextjs`
  - [x] Verify no peer dependency conflicts
  - [x] Verify `pnpm build` still succeeds

- [x] **Task 5: Environment Validation** (AC: #5)
  - [x] Create `.env.example` with ALL vars documented (see Dev Notes for full list)
  - [x] Create `.env` from `.env.example` with dev values
  - [x] Configure `src/env.js` via `@t3-oss/env-nextjs`:
    - Server: DATABASE_URL, REDIS_URL, AUTH_SECRET, NEXTAUTH_URL, GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET, MONOBANK_TOKEN, NP_API_KEY, TELEGRAM_BOT_TOKEN, RESEND_API_KEY, SENTRY_DSN, R2_ACCESS_KEY, R2_SECRET_KEY, R2_BUCKET_NAME, R2_ENDPOINT
    - Client: NEXT_PUBLIC_APP_URL
  - [x] Mark dev-only vars as optional (Monobank, NP, Telegram, Sentry, R2, Resend — not needed for local dev)
  - [x] Test: remove required var → build fails with clear error

- [x] **Task 6: Design System Tokens** (AC: #6)
  - [x] Configure `src/styles/globals.css` (Tailwind v4 CSS-based config):
    - Colors: Sage Modern palette via `@theme` directive and CSS custom properties
    - Fonts: Playfair Display (display) + Inter (sans) via `next/font/google`
    - Border radius: buttons 14px, cards 16px, inputs 10px, pills 12px
  - [x] Override shadcn/ui default CSS variables with Sage Modern values
  - [x] Base styles: `bg-cream`, `text-deep-forest`, `font-sans` (Inter)
  - [x] Configure fonts in `src/app/layout.tsx` via `next/font/google`

- [x] **Task 7: Project Structure** (AC: #7)
  - [x] Create all directories per Architecture spec (see Dev Notes for full tree)
  - [x] Add `.gitkeep` to empty directories
  - [x] Create placeholder `index.ts` barrel exports where logical:
    - `src/server/db/schema/index.ts`
    - `src/server/events/types.ts` (empty AppEvents type)
    - `src/server/jobs/queues.ts` (empty placeholder)
  - [x] Create `emails/` directory for React Email templates
  - [x] Create `scripts/` directory with placeholder `seed.ts`
  - [x] Create `tests/e2e/`, `tests/fixtures/`, `tests/helpers/`

- [x] **Task 8: Final Verification** (AC: all)
  - [x] `pnpm dev` starts without errors
  - [x] `pnpm build` completes without errors
  - [x] `pnpm typecheck` passes
  - [x] Docker Compose services healthy
  - [x] All shadcn/ui components importable
  - [x] Design tokens render correctly

## Dev Notes

### Technical Stack (exact versions)

- **Framework:** Next.js 15 (App Router, RSC, Turbopack dev)
- **Language:** TypeScript strict mode
- **ORM:** Drizzle ORM + drizzle-kit
- **Auth:** NextAuth (Auth.js) v5 + Drizzle adapter
- **API:** tRPC + Server Actions
- **Styling:** Tailwind CSS + shadcn/ui (Radix primitives)
- **Package Manager:** pnpm

### Initialization Commands (exact sequence)

```bash
# 1. Scaffold
pnpm create t3-app@latest fragrance-app
# Select: TypeScript, tRPC, NextAuth, Drizzle, Tailwind, App Router

# 2. shadcn/ui
cd fragrance-app
npx shadcn@latest init

# 3. Core components (one command)
npx shadcn@latest add button input dialog sheet select toast avatar badge card tabs accordion skeleton tooltip separator scroll-area radio-group carousel dropdown-menu

# 4. Additional deps
pnpm add bullmq ioredis resend @react-email/components sharp pino pino-pretty @sentry/nextjs

# 5. Dev tooling
pnpm add -D prettier prettier-plugin-tailwindcss
```

### Sage Modern Color Palette (exact hex)

| Token | Hex | CSS Variable | Tailwind Key |
|-------|-----|-------------|-------------|
| Deep Forest | #14231A | `--color-deep-forest` | `deep-forest` |
| Sage | #1B4D3E | `--color-sage` | `sage` |
| Emerald | #2D8B5A | `--color-emerald` | `emerald` |
| Dark Sage | #4A6B5A | `--color-dark-sage` | `dark-sage` |
| Lichen | #8B9E90 | `--color-lichen` | `lichen` |
| Antique Gold | #C4A962 | `--color-gold` | `gold` |
| Dark Gold | #8B6914 | `--color-gold-text` | `gold-text` |
| Warm Sand | #F2EDE7 | `--color-warm-sand` | `warm-sand` |
| Cream | #FAF9F6 | `--color-cream` | `cream` |
| Error | #C75450 | `--color-error` | `error` |
| Warning | #B8860B | `--color-warning` | `warning` |

### CSS Custom Properties (globals.css)

```css
:root {
  --bg-primary: #FAF9F6;
  --bg-secondary: #F2EDE7;
  --bg-input: #FFFFFF;
  --text-primary: #14231A;
  --text-secondary: #4A6B5A;
  --text-muted: #8B9E90;
  --accent-primary: #1B4D3E;
  --accent-gold: #C4A962;
  --accent-gold-text: #8B6914;
  --accent-trust: #2D8B5A;
  --accent-error: #C75450;
  --border-default: #E8E5DE;
  --border-input: #C4B99A;
}
```

Override shadcn/ui CSS variables to map to Sage Modern tokens. shadcn uses HSL format — convert hex to HSL for `--background`, `--foreground`, `--primary`, `--secondary`, etc.

### Typography (next/font)

```typescript
// src/app/layout.tsx
import { Playfair_Display, Inter } from 'next/font/google'

const playfair = Playfair_Display({
  subsets: ['latin', 'cyrillic'],
  variable: '--font-playfair',
  display: 'swap',
})

const inter = Inter({
  subsets: ['latin', 'cyrillic'],
  variable: '--font-inter',
  display: 'swap',
})
```

- **Playfair Display** — product names (26px 600), section headings (22px 600). Public pages only.
- **Inter** — all UI text, dashboard, forms, body. Default font.
- Include `cyrillic` subset (Ukrainian content).

### Design Tokens (Tailwind v4 CSS-based config)

> **Note:** Tailwind v4 (generated by T3 v7.40) uses CSS-based `@theme` directive in `src/styles/globals.css` instead of `tailwind.config.ts`. The config below is the **logical equivalent** implemented via CSS custom properties. See `globals.css` for actual implementation.

```css
/* src/styles/globals.css — @theme section */
--font-sans: var(--font-inter), ...;
--font-display: var(--font-playfair), Georgia, serif;
--color-deep-forest: #14231A;
--color-sage: #1B4D3E;
--color-emerald: #2D8B5A;
--color-dark-sage: #4A6B5A;
--color-lichen: #8B9E90;
--color-gold: #C4A962;
--color-gold-text: #8B6914;
--color-warm-sand: #F2EDE7;
--color-cream: #FAF9F6;
--radius-btn: 14px;
--radius-card: 16px;
--radius-input: 10px;
--radius-pill: 12px;
```

### Environment Variables (.env.example)

```bash
# === Required for dev ===
DATABASE_URL="postgresql://postgres:postgres@localhost:5432/fragrance_dev"
REDIS_URL="redis://localhost:6379"
AUTH_SECRET="dev-secret-change-in-production"
NEXTAUTH_URL="http://localhost:3000"

# === Required for build, optional values for dev ===
NEXT_PUBLIC_APP_URL="http://localhost:3000"

# === Optional for local dev (features disabled without them) ===
GOOGLE_CLIENT_ID=""
GOOGLE_CLIENT_SECRET=""
MONOBANK_TOKEN=""
NP_API_KEY=""
TELEGRAM_BOT_TOKEN=""
RESEND_API_KEY=""
SENTRY_DSN=""
R2_ACCESS_KEY=""
R2_SECRET_KEY=""
R2_BUCKET_NAME=""
R2_ENDPOINT=""
```

### Docker Compose Dev (docker/docker-compose.dev.yml)

```yaml
services:
  postgres:
    image: postgres:16-alpine
    ports:
      - "5432:5432"
    environment:
      POSTGRES_DB: fragrance_dev
      POSTGRES_USER: postgres
      POSTGRES_PASSWORD: postgres
    volumes:
      - pgdata:/var/lib/postgresql/data
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U postgres"]
      interval: 5s
      timeout: 5s
      retries: 5

  redis:
    image: redis:7-alpine
    ports:
      - "6379:6379"
    healthcheck:
      test: ["CMD", "redis-cli", "ping"]
      interval: 5s
      timeout: 5s
      retries: 5

volumes:
  pgdata:
```

### Directory Structure (create all)

```
src/
├── server/
│   ├── db/schema/          # Drizzle schemas (future stories)
│   ├── services/           # Business logic
│   ├── jobs/               # BullMQ job handlers
│   ├── events/             # Internal event bus
│   └── lib/                # External API clients
├── components/
│   ├── ui/                 # shadcn/ui (auto-generated)
│   ├── layout/             # Header, Footer, Nav
│   ├── product/            # ProductCard, SellerBadge, etc.
│   ├── checkout/           # MicroCheckout, NPAutocomplete
│   ├── seller/             # Seller dashboard components
│   ├── admin/              # Admin panel components
│   ├── auth/               # Login, Register forms
│   ├── search/             # SearchBar, Filters
│   ├── order/              # OrderCard, Timeline
│   ├── review/             # ReviewForm, StarRating
│   └── dispute/            # DisputeForm, Timeline
├── stores/                 # Zustand stores (cart.ts future)
├── hooks/                  # Custom hooks
├── types/                  # Shared TypeScript types
└── lib/                    # Utilities (cn, formatPrice, etc.)
emails/                     # React Email templates
docker/                     # Docker configs
scripts/                    # seed.ts, migrate.ts
tests/
├── e2e/                    # Playwright tests
├── fixtures/               # Test data
└── helpers/                # Test utilities
```

### Naming Conventions (enforce from Day 1)

| Element | Convention | Example |
|---------|-----------|---------|
| DB tables | snake_case, plural | `master_fragrances`, `seller_listings` |
| DB columns | snake_case | `created_at`, `seller_id`, `is_verified` |
| React components | PascalCase `.tsx` | `ProductCard.tsx`, `SellerBadge.tsx` |
| Component dirs | kebab-case | `components/product/` |
| Utilities | camelCase `.ts` | `formatPrice.ts` |
| Drizzle schemas | camelCase `.ts` | `catalog.ts`, `orders.ts` |
| tRPC routers | camelCase `.ts` | `catalog.ts`, `order.ts` |
| Constants | SCREAMING_SNAKE | `MAX_UPLOAD_SIZE`, `SLA_CONFIRM_HOURS` |
| Zod schemas | camelCase + Schema | `createListingSchema` |
| Types | PascalCase, no `I` prefix | `Order`, `SellerListing` |

### Import Alias

Use `@/` for all internal imports (T3 default):
```typescript
import { Button } from "@/components/ui/button"
import { db } from "@/server/db"
```

### Import Order (enforce via ESLint)

```typescript
// 1. React/Next.js
// 2. Third-party libraries
// 3. Internal — server (@/server/...)
// 4. Internal — components (@/components/...)
// 5. Internal — utils/types (@/lib/...)
```

### package.json Scripts (verify/add)

```json
{
  "dev": "next dev --turbopack",
  "build": "next build",
  "start": "next start",
  "lint": "next lint && tsc --noEmit",
  "db:push": "drizzle-kit push",
  "db:generate": "drizzle-kit generate",
  "db:migrate": "drizzle-kit migrate",
  "db:seed": "tsx scripts/seed.ts",
  "db:studio": "drizzle-kit studio"
}
```

### Anti-Patterns to Avoid

- Do NOT use `npm` — this project uses `pnpm`
- Do NOT install Zustand yet — it's for Story 4.1 (Cart)
- Do NOT create any DB schemas yet — that's Story 1.2+
- Do NOT configure Google OAuth yet — that's Story 1.2
- Do NOT create any pages beyond the T3 default — that's future stories
- Do NOT use `any` type — use `unknown` + type narrowing
- Do NOT use inline styles — only Tailwind classes
- Do NOT add `prettier-plugin-tailwindcss` to `.prettierrc` without verifying it doesn't conflict with existing ESLint config

### What This Story Does NOT Include

- No DB schemas (Story 1.2+)
- No auth configuration beyond T3 defaults (Story 1.2)
- No pages or routes (Story 1.2+)
- No API endpoints (Story 1.2+)
- No seed data (Story 2.1)
- No Sentry configuration (just install package)
- No CI/CD pipeline (separate infrastructure task)

### Project Structure Notes

- T3 generates `src/app/`, `src/server/`, `src/trpc/` — keep as-is
- shadcn/ui generates `src/components/ui/` and `src/lib/utils.ts` — keep as-is
- Additional directories are created empty with `.gitkeep`
- `emails/` at project root (not inside `src/`) — React Email convention

### References

- [Source: architecture.md#Starter Template Evaluation] — T3 scaffold commands and rationale
- [Source: architecture.md#Complete Project Directory Structure] — full directory tree
- [Source: architecture.md#Implementation Patterns & Consistency Rules] — naming conventions
- [Source: architecture.md#Development Workflow] — package.json scripts, local dev
- [Source: ux-design-specification.md#Color System: Sage Modern] — exact color hex values
- [Source: ux-design-specification.md#Typography System] — font pairing and sizes
- [Source: ux-design-specification.md#Spacing & Layout Foundation] — spacing scale, border radius
- [Source: epics.md#Story 1.1] — acceptance criteria

## Dev Agent Record

### Agent Model Used
Claude claude-4.6-opus (Cursor IDE)

### Debug Log References
- T3 scaffold created via `pnpm create t3-app@latest` v7.40.0 with --CI flag
- Discord auth removed, replaced with empty providers (Google OAuth is Story 1.2)
- shadcn/ui toast component deprecated → replaced with sonner
- Tailwind v4 generated by T3 (CSS-based config via `@theme` instead of `tailwind.config.ts`)
- Sage Modern palette applied via CSS custom properties in globals.css
- Port conflicts with existing cv-reviewer Docker containers resolved by stopping them

### Completion Notes List
- T3 scaffold (v7.40.0) creates Next.js 15.5.12 with Tailwind v4, tRPC v11, NextAuth v5 beta, Drizzle 0.41
- shadcn/ui v3.8.4 initialized with New York style, 18 components installed (sonner instead of deprecated toast)
- Docker Compose dev with PostgreSQL 16-alpine and Redis 7-alpine, both healthy
- All additional deps installed: bullmq, ioredis, resend, @react-email/components, sharp, pino, pino-pretty, @sentry/nextjs
- Environment validation via @t3-oss/env-nextjs + Zod: DATABASE_URL required, optional vars for external services
- Sage Modern design tokens: 11 custom colors, Playfair Display + Inter fonts with cyrillic subset, custom border radii
- Full project directory structure created with .gitkeep files and placeholder barrel exports
- All verification passed: pnpm dev (Turbopack), pnpm build, pnpm typecheck, Docker healthy

### Change Log
- 2026-02-09: Story 1.1 implemented — full project scaffold with T3 stack, shadcn/ui, Docker, design system, project structure
- 2026-02-09: Code Review fixes — created eslint.config.mjs (ESLint 9 flat config with next + typescript-eslint), .prettierrc (Prettier + tailwind plugin), installed eslint + eslint-config-next + typescript-eslint + @eslint/eslintrc as devDeps, migrated lint script from deprecated `next lint` to `eslint .`, deleted start-database.sh, fixed types.ts eslint directive, fixed story docs (AUTH_SECRET naming, env.js path, toast→sonner, tailwind.config.ts→CSS @theme, added post.ts to File List, drizzle config note)

### File List
- package.json (modified: renamed to fragrance-app, added lint/db:seed scripts)
- pnpm-lock.yaml (modified: all deps)
- tsconfig.json (T3 generated)
- next.config.js (T3 generated)
- postcss.config.js (T3 generated)
- drizzle.config.ts (modified: table filter fragrance_*; NOTE: schema path points to single `schema.ts` — update to `schema/` directory when domain schemas are added in Story 1.2+)
- components.json (shadcn/ui generated)
- .env (created: dev environment variables)
- .env.example (created: documented all vars)
- .gitignore (T3 generated)
- .dockerignore (created)
- docker/docker-compose.dev.yml (created)
- src/env.js (modified: full var set with Zod validation)
- src/app/layout.tsx (modified: Playfair + Inter fonts, Ukrainian lang)
- src/app/page.tsx (T3 generated)
- src/styles/globals.css (modified: Sage Modern tokens, shadcn/ui overrides)
- src/server/auth/config.ts (modified: removed Discord, empty providers)
- src/server/db/index.ts (T3 generated)
- src/server/db/schema.ts (modified: fragrance_ table prefix; contains T3 example `posts` table — replace in Story 1.2+)
- src/server/api/routers/post.ts (T3 generated example router — replace in Story 1.2+)
- src/server/db/schema/index.ts (created: barrel export)
- src/server/events/types.ts (created: AppEvents interface)
- src/server/jobs/queues.ts (created: placeholder)
- src/lib/utils.ts (shadcn/ui generated)
- src/components/ui/button.tsx (shadcn/ui)
- src/components/ui/input.tsx (shadcn/ui)
- src/components/ui/dialog.tsx (shadcn/ui)
- src/components/ui/sheet.tsx (shadcn/ui)
- src/components/ui/select.tsx (shadcn/ui)
- src/components/ui/sonner.tsx (shadcn/ui)
- src/components/ui/avatar.tsx (shadcn/ui)
- src/components/ui/badge.tsx (shadcn/ui)
- src/components/ui/card.tsx (shadcn/ui)
- src/components/ui/tabs.tsx (shadcn/ui)
- src/components/ui/accordion.tsx (shadcn/ui)
- src/components/ui/skeleton.tsx (shadcn/ui)
- src/components/ui/tooltip.tsx (shadcn/ui)
- src/components/ui/separator.tsx (shadcn/ui)
- src/components/ui/scroll-area.tsx (shadcn/ui)
- src/components/ui/radio-group.tsx (shadcn/ui)
- src/components/ui/carousel.tsx (shadcn/ui)
- src/components/ui/dropdown-menu.tsx (shadcn/ui)
- scripts/seed.ts (created: placeholder)
- src/components/layout/.gitkeep (created)
- src/components/product/.gitkeep (created)
- src/components/checkout/.gitkeep (created)
- src/components/seller/.gitkeep (created)
- src/components/admin/.gitkeep (created)
- src/components/auth/.gitkeep (created)
- src/components/search/.gitkeep (created)
- src/components/order/.gitkeep (created)
- src/components/review/.gitkeep (created)
- src/components/dispute/.gitkeep (created)
- src/stores/.gitkeep (created)
- src/hooks/.gitkeep (created)
- src/types/.gitkeep (created)
- src/server/services/.gitkeep (created)
- src/server/lib/.gitkeep (created)
- emails/.gitkeep (created)
- tests/e2e/.gitkeep (created)
- tests/fixtures/.gitkeep (created)
- tests/helpers/.gitkeep (created)
- eslint.config.mjs (created: ESLint 9 flat config — next/core-web-vitals + typescript-eslint recommended)
- src/server/events/types.ts (modified: updated eslint-disable directive for @typescript-eslint/no-empty-object-type)
- .prettierrc (created: Prettier config with prettier-plugin-tailwindcss)
- README.md (T3 generated)
