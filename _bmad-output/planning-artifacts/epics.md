---
stepsCompleted: ['step-01-validate-prerequisites', 'step-02-design-epics', 'step-03-create-stories', 'step-04-final-validation']
status: complete
inputDocuments:
  - prd.md
  - architecture.md
  - ux-design-specification.md
---

# fragrance-app - Epic Breakdown

## Overview

This document provides the complete epic and story breakdown for fragrance-app, decomposing the requirements from the PRD, UX Design if it exists, and Architecture requirements into implementable stories.

## Requirements Inventory

### Functional Requirements

FR1: Неавторизований відвідувач може переглядати каталог, картки товарів і профілі продавців без реєстрації
FR2: Покупець може зареєструватись через email + пароль або Google OAuth
FR3: Продавець може зареєструватись з email, телефоном (SMS-верифікація) та даними ФОП або паспортними даними
FR4: Продавець може завантажити документи для верифікації при реєстрації
FR5: Система відображає бейдж "Верифікований" на профілі та картках товарів верифікованого продавця
FR6: Покупець може авторизуватись та відновити пароль через email
FR7: Адмін може створювати, редагувати та видаляти записи в Master Catalog (назва, бренд, ноти, парфумер, рік, концентрація, фото, опис)
FR8: Покупець може шукати товари за текстовим запитом з автокомплітом по назві аромату і бренду
FR9: Покупець може фільтрувати каталог за брендом, ціною, статтю, типом (флакон/відливант/мініатюра), об'ємом та рейтингом продавця
FR10: Покупець може сортувати результати за ціною, популярністю, новизною та рейтингом продавця
FR11: Картка товару відображає: назву, бренд, фото, ціну, об'єм, тип, концентрацію, ноти (верхні/серцеві/базові), опис, інформацію про продавця (ім'я, рейтинг, кількість продажів, бейдж), відгуки покупців
FR12: Картка товару відображає блок "Цей аромат також продають" зі списком інших продавців та їхніми цінами
FR13: Покупець може додати товар в обране (збереження без сповіщень)
FR14: Продавець може подати запит на додавання нового аромату до Master Catalog, якщо його не знайдено
FR15: Публічні сторінки каталогу мають людські URL, meta-теги, Open Graph та structured data (Product schema)
FR16: Покупець може додати товар в кошик та оформити замовлення
FR17: Покупець може оплатити замовлення банківською карткою через Monobank Acquiring (Visa/Mastercard/Apple Pay/Google Pay)
FR18: Покупець може обрати відділення Нової Пошти для доставки з автокомплітом
FR19: Система розраховує вартість доставки через НП API
FR20: Покупець може переглядати список своїх замовлень зі статусами
FR21: Покупець може відстежувати доставку замовлення за номером ТТН
FR22: Продавець може додати товар, обравши аромат з Master Catalog та вказавши ціну, об'єм, тип, стан, кількість та коментар
FR23: Продавець може додавати відливанти: вибір аромату + об'єм відливанту + ціна
FR24: Продавець може додавати б/у товари із зазначенням стану та залишку об'єму
FR25: Продавець може редагувати та деактивувати свої товарні позиції
FR26: Продавець може переглядати список замовлень зі статусами (нове → підтверджене → відправлене → отримане)
FR27: Продавець може підтвердити або відхилити замовлення
FR28: Продавець може створити ТТН Нової Пошти для замовлення прямо в кабінеті
FR29: Продавець може переглядати спрощену статистику продажів (загальна сума, кількість замовлень за період)
FR30: Продавець може завантажувати фото товарів
FR31: Покупець може залишити відгук на продавця після отримання замовлення (1-5 зірок + текст)
FR32: Система розраховує та відображає рейтинг продавця як середнє всіх відгуків
FR33: Картка продавця відображає ФОП/ПІБ відповідно до ЗУ "Про електронну комерцію"
FR34: Покупець може відкрити спір щодо замовлення із зазначенням типу проблеми та прикріпленням фото
FR35: Продавець отримує сповіщення про відкритий спір та може відповісти з пропозицією рішення
FR36: Покупець може бачити статус та прогрес відкритого спору
FR37: Адмін може переглядати та обробляти заявки на верифікацію продавців (approve/reject з причиною)
FR38: Адмін може модерувати відгуки (залишити/видалити/приховати за скаргою)
FR39: Адмін може обробляти запити на додавання нових ароматів до Master Catalog
FR40: Адмін може переглядати та медіювати спори між покупцями та продавцями
FR41: Адмін може переглядати базову статистику платформи (замовлення, GMV, нові продавці/покупці)
FR42: Адмін може видавати warning або блокувати продавця
FR43: Продавець отримує Telegram-сповіщення про нові замовлення, підтвердження, спори
FR44: Покупець отримує email-сповіщення про статус замовлення (підтверджено, відправлено, доставлено)
FR45: Покупець отримує post-purchase email із запитом на відгук після отримання замовлення

### NonFunctional Requirements

NFR1: Публічні сторінки завантажуються з LCP < 2.5s
NFR2: Інтерактивні елементи реагують з INP < 200ms
NFR3: Layout shift CLS < 0.1
NFR4: TTFB для SSR-сторінок < 800ms
NFR5: API endpoints відповідають за < 500ms (p95)
NFR6: Error rate < 1%
NFR7: Система підтримує 200 одночасних користувачів на MVP
NFR8: PII шифруються at rest в БД
NFR9: Всі з'єднання через HTTPS (TLS 1.2+)
NFR10: Карткові дані не зберігаються на платформі (Monobank обробляє)
NFR11: Збір персональних даних вимагає явної згоди
NFR12: Паролі як salted hashes (bcrypt/argon2)
NFR13: Сесії з TTL та механізмом інвалідації
NFR14: Адмін-панель доступна тільки авторизованим адміністраторам
NFR15: Rate limiting на auth endpoints
NFR16: Зростання від 200 до 3,000 замовлень/міс без re-architecture
NFR17: Master Catalog від 2,000 до 15,000+ позицій без деградації пошуку
NFR18: Від 50 до 200+ активних продавців
NFR19: Зображення через CDN з автоматичним resize
NFR20: Semantic HTML для публічних сторінок
NFR21: Alt-текст для всіх зображень
NFR22: Keyboard navigation для інтерактивних елементів
NFR23: Колірний контраст 4.5:1 мінімум
NFR24: Form inputs з associated labels
NFR25: Monobank Acquiring API з fallback
NFR26: Нова Пошта API з fallback (ручне введення ТТН)
NFR27: Telegram Bot API з email fallback
NFR28: Google OAuth з email fallback
NFR29: SMTP з retry queue
NFR30: Uptime 99.5%
NFR31: Auto-restart після падіння
NFR32: Backup БД щоденно, retention 30 днів
NFR33: Zero data loss для транзакцій

### Additional Requirements

**З Architecture:**
- Starter template: create-t3-app (Next.js 15 + TypeScript + tRPC + NextAuth + Drizzle + Tailwind + Zod) + shadcn/ui
- Docker Compose для dev infrastructure (PostgreSQL 16 + Redis 7)
- Docker Compose для production deployment
- Database sessions в PostgreSQL (NextAuth Drizzle adapter)
- RBAC: 4 ролі (guest/buyer/seller/admin) через middleware chain
- tRPC + React Query для server state management
- Zustand для client state management (cart, UI)
- React Hook Form + Zod для complex forms
- Server Actions + Zod для simple mutations
- BullMQ + Redis для background jobs (notifications, SLA enforcement, image processing, НП polling, stock release)
- Internal Event Bus (typed EventEmitter) для inter-module communication
- Event Sourcing Lite для orders та payments (order_events, payment_events таблиці)
- Cloudflare R2 + CDN для image storage
- Resend + React Email для email notifications
- PostgreSQL FTS + pg_trgm для search
- Three-tier caching: Cloudflare CDN (static) + Next.js ISR (pages) + Redis (data)
- Money stored as integer (kopiykas)
- PII encryption via pgcrypto
- Sentry + Better Stack + pino для monitoring
- GitHub Actions для CI/CD (lint → test → build → SSH deploy → PM2 restart)
- Vitest для unit/integration testing, Playwright для E2E
- Drizzle schemas organized by domain module
- Implementation sequence: scaffold → DB schema → auth → catalog → listings → product cards → search → checkout → orders → НП → notifications → reviews → disputes → admin → SEO
- Modular Monolith architecture з extractable modules
- Hetzner VPS (CX22, 4GB RAM) + Cloudflare DNS/CDN/DDoS/SSL

**З UX Design:**
- Mobile-first design: 60-70% трафіку з мобільних (Instagram/Telegram)
- In-App Browser First principle: Telegram/Instagram WebView як primary environment
- JS Bundle < 150KB gzipped (WebView performance budget)
- Sage Modern color system (Deep Forest, Sage, Emerald, Gold, Cream palette)
- Typography: Playfair Display (display) + Inter (UI) через next/font
- Two-zone visual strategy: Premium public pages + Efficient dashboard
- Product Card як THE ONE interaction (двошарова архітектура: casual layer + expert layer)
- Best Offer Algorithm (рейтинг ≥ 4.0 → ціна ascending → default offer)
- Trust Badge system: Buyer Protection badge + категоріальні seller badges (Новий/Верифікований/Надійний/Топ)
- "Buy Now" мікро-checkout: single-item → bottom sheet modal (Vaul drawer) без сторінки кошика
- Adaptive checkout: single item → micro-checkout, multi → cart page
- SLA-таймери на замовленнях видимі для покупця
- Sticky Bottom Bar (IntersectionObserver) для mobile CTA
- One-Viewport Rule: above the fold product card на iPhone 14 Telegram WebView
- Post-purchase communication: "Тиша = паніка" — кожна зміна статусу → сповіщення
- Discovery failure UX: "Нічого не знайдено" ≠ dead end
- Grid/List toggle для каталогу
- Responsive breakpoints: Mobile (320-767px), Tablet (768-1023px), Desktop (1024px+)
- OG Preview для Telegram/Instagram
- Skeleton-first loading для всіх компонентів
- WebView-specific rules: redirect-based OAuth/3DS, safe area insets, no popups

### FR Coverage Map

FR1: Epic 1 — Guest browsing (публічний каталог без реєстрації)
FR2: Epic 1 — Buyer registration (email + Google OAuth)
FR3: Epic 1 — Seller registration (email, phone SMS, FOP/passport)
FR4: Epic 1 — Document upload для верифікації продавця
FR5: Epic 1 — Verified badge на профілі та картках
FR6: Epic 1 — Login + password recovery
FR7: Epic 2 — Master Catalog CRUD (admin)
FR8: Epic 2 — Search + autocomplete (PG FTS + pg_trgm)
FR9: Epic 2 — Catalog filters (brand, price, gender, type, volume, rating)
FR10: Epic 2 — Catalog sorting (price, popularity, date, rating)
FR11: Epic 3 — Product card display (двошарова архітектура)
FR12: Epic 3 — "Також продають" multi-seller view
FR13: Epic 3 — Favorites (збереження в обране)
FR14: Epic 2 — New fragrance request (продавець → адмін)
FR15: Epic 2 — SEO (human URLs, meta, OG, structured data, sitemap)
FR16: Epic 4 — Cart + order creation
FR17: Epic 4 — Monobank payment (card/Apple Pay/Google Pay)
FR18: Epic 4 — НП autocomplete (department search)
FR19: Epic 4 — Delivery cost calculation (НП API)
FR20: Epic 5 — Buyer order list with statuses
FR21: Epic 5 — Order tracking (ТТН + НП API)
FR22: Epic 3 — Seller listing from Master Catalog
FR23: Epic 3 — Decant support (volume + price)
FR24: Epic 3 — Used items support (condition + remaining volume)
FR25: Epic 3 — Listing edit/deactivate
FR26: Epic 5 — Seller order list with statuses
FR27: Epic 5 — Order confirm/reject
FR28: Epic 5 — ТТН generation (НП API)
FR29: Epic 5 — Seller sales statistics
FR30: Epic 3 — Photo upload (R2 + CDN)
FR31: Epic 7 — Review creation (1-5 stars + text)
FR32: Epic 7 — Rating calculation (average)
FR33: Epic 7 — Seller FOP/PIB display
FR34: Epic 8 — Dispute creation (4 types)
FR35: Epic 8 — Dispute notification + seller response
FR36: Epic 8 — Dispute status tracking + timeline
FR37: Epic 9 — Seller verification queue (approve/reject)
FR38: Epic 9 — Review moderation
FR39: Epic 9 — Catalog request handling
FR40: Epic 8 — Dispute mediation (Story 8.3)
FR41: Epic 9 — Platform statistics (GMV, orders, users)
FR42: Epic 9 — Seller warning/block
FR43: Epic 6 — Telegram notifications (sellers)
FR44: Epic 6 — Email notifications (buyers)
FR45: Epic 6 — Post-purchase review request email

## Epic List

### Epic 1: Фундамент проєкту та Автентифікація
Користувачі можуть зареєструватись, увійти та отримати доступ до платформи з відповідними ролями. Включає scaffold проєкту (T3 + shadcn/ui + Docker Compose), DB schema, NextAuth (Google OAuth + email/password), RBAC middleware, реєстрацію buyer/seller, завантаження документів верифікації, бейдж верифікації, відновлення пароля.
**FRs covered:** FR1, FR2, FR3, FR4, FR5, FR6

### Epic 2: Master Catalog та Пошук
Користувачі можуть знаходити та переглядати аромати в каталозі через пошук, фільтри та SEO-оптимізовані сторінки. Включає Master Catalog CRUD + seed (топ-500), PG FTS + pg_trgm search з автокомплітом, фільтри, сортування, SSR/ISR каталог, людські URL, meta-теги, OG, structured data, sitemap, запит на новий аромат.
**FRs covered:** FR7, FR8, FR9, FR10, FR14, FR15

### Epic 3: Лістинги продавців та Картки товарів
Продавці можуть виставляти товари, покупці — переглядати детальні картки та порівнювати пропозиції від різних продавців. Включає створення лістингу з Master Catalog, відливанти, б/у товари, edit/deactivate, фото (R2 + CDN), двошарову картку товару (above/below fold), multi-seller view з best offer, обране.
**FRs covered:** FR11, FR12, FR13, FR22, FR23, FR24, FR25, FR30

### Epic 4: Кошик та Checkout
Покупці можуть оплатити товар через зручний checkout з доставкою Новою Поштою. Включає кошик (Zustand), micro-checkout (bottom sheet), adaptive flow, НП автокомпліт, розрахунок доставки, Monobank payment (card/Apple Pay/Google Pay), 3DS redirect, stock lock.
**FRs covered:** FR16, FR17, FR18, FR19

### Epic 5: Життєвий цикл замовлень та Доставка
Покупці та продавці можуть відстежувати та керувати замовленнями від підтвердження до отримання. Включає списки замовлень buyer/seller, order state machine + event sourcing lite, підтвердження/відхилення, ТТН генерація (НП API), трекінг, BullMQ jobs (SLA, stock release, НП polling), статистику продажів.
**FRs covered:** FR20, FR21, FR26, FR27, FR28, FR29

### Epic 6: Сповіщення
Продавці та покупці отримують своєчасні сповіщення про кожну зміну статусу замовлення. Включає Telegram Bot (продавці), Resend + React Email (покупці), post-purchase email, BullMQ notification queue, template registry + channel routing.
**FRs covered:** FR43, FR44, FR45

### Epic 7: Відгуки та Система довіри
Покупці можуть залишати відгуки, платформа відображає trust signals для побудови впевненості. Включає відгуки (1-5 зірок + текст), розрахунок рейтингу, публічний профіль продавця з ФОП/ПІБ, категоріальні seller badges, Buyer Protection badge.
**FRs covered:** FR31, FR32, FR33

### Epic 8: Спори та Вирішення
Покупці можуть відкрити спір, обидві сторони бачать прогрес вирішення. Включає 4 типи спорів, фото/докази, сповіщення продавця + відповідь, статус-трекінг + timeline, SLA таймери (48h), auto-resolve при таймауті.
**FRs covered:** FR34, FR35, FR36

### Epic 9: Адмін-панель
Адміністратори можуть управляти платформою: верифікувати продавців, модерувати контент, вирішувати спори. Включає верифікацію (approve/reject), модерацію відгуків, запити нових ароматів, медіацію спорів, дашборд статистики, warning/блокування продавців.
**FRs covered:** FR37, FR38, FR39, FR40, FR41, FR42

## Epic 1: Фундамент проєкту та Автентифікація

Користувачі можуть зареєструватись, увійти та отримати доступ до платформи з відповідними ролями. Включає scaffold проєкту (T3 + shadcn/ui + Docker Compose), DB schema, NextAuth (Google OAuth + email/password), RBAC middleware, реєстрацію buyer/seller, завантаження документів верифікації, бейдж верифікації, відновлення пароля.

### Story 1.1: Project Scaffold та Development Environment

As a **developer**,
I want a fully configured project with all core tools and dev infrastructure,
So that I can start building features on a solid, consistent foundation.

**Acceptance Criteria:**

**Given** project needs to be created
**When** T3 scaffold is run with options (TypeScript, tRPC, NextAuth, Drizzle, Tailwind, App Router)
**Then** a working Next.js 15 project exists with all selected integrations configured
**And** `pnpm dev` starts the app with Turbopack without errors

**Given** shadcn/ui needs initialization
**When** `npx shadcn@latest init` and core components are added (button, input, dialog, sheet, select, toast, avatar, badge, card, tabs, accordion, skeleton, tooltip, separator, scroll-area, radio-group, carousel, dropdown-menu)
**Then** all components are available in `src/components/ui/`

**Given** dev infrastructure is needed
**When** Docker Compose dev config is created (`docker/docker-compose.dev.yml`)
**Then** `docker compose up` starts PostgreSQL 16 and Redis 7 and the app connects to both

**Given** additional dependencies are needed
**When** bullmq, ioredis, resend, @react-email/components, sharp, pino, pino-pretty, @sentry/nextjs are installed
**Then** all packages resolve without version conflicts

**Given** environment validation is configured
**When** `.env.example` is created with all required vars and `src/env.ts` validates them via `@t3-oss/env-nextjs` + Zod
**Then** the build fails if required env vars are missing

**Given** design system tokens are needed
**When** `tailwind.config.ts` is configured with Sage Modern palette, Playfair Display + Inter fonts (via next/font), spacing scale, border-radius, and CSS custom properties in `globals.css`
**Then** the design system is available across all components

**Given** project structure needs to be established
**When** the directory structure is created per Architecture spec
**Then** folders exist for `src/server/db/schema/`, `src/server/services/`, `src/server/jobs/`, `src/server/events/`, `src/server/lib/`, `src/components/{ui,layout,product,checkout,seller,admin,auth,search,order,review,dispute}/`, `emails/`, `docker/`, `scripts/`, `tests/`

### Story 1.2: Buyer Registration, Login та Password Recovery

As a **покупець**,
I want to register, login, and recover my password,
So that I can access my account and make purchases securely.

**Acceptance Criteria:**

**Given** a visitor is on the registration page
**When** they submit email + password (valid format, min 8 chars)
**Then** a new user account is created with role `buyer`, password stored as bcrypt hash, and the user is logged in
**And** the users, accounts, and sessions tables are created in the database (Drizzle schema `users.ts`)

**Given** a visitor is on the registration page
**When** they click "Продовжити з Google"
**Then** they are redirected to Google OAuth consent (redirect-based, no popup)
**And** upon success, a new user account is created with role `buyer` and linked Google account
**And** they are returned to the page they were on before (intent preservation via state param)

**Given** a registered user is on the login page
**When** they enter valid email + password
**Then** they are authenticated, a database session is created with TTL, and they are redirected to the previous page

**Given** a user has forgotten their password
**When** they request a password reset via email
**Then** a reset link is sent to their email (Resend)
**And** clicking the link allows them to set a new password

**Given** a user submits invalid registration data
**When** email is already taken or password is too short
**Then** specific inline error messages are shown (not generic "error")

**Given** the login page is rendered
**When** viewed on mobile (375px)
**Then** the form is mobile-first responsive, all inputs have associated labels, semantic HTML is used
**And** Google OAuth button is prominent (primary action)

**Given** auth endpoints exist
**When** more than 10 requests per minute come from one IP
**Then** rate limiting returns 429 status

### Story 1.3: RBAC Middleware та Guest Access

As a **неавторизований відвідувач**,
I want to browse public pages without registration,
So that I can explore the platform before committing to an account.

**Acceptance Criteria:**

**Given** middleware.ts is configured
**When** a request arrives for a public route (`(public)/*`)
**Then** the request passes through without authentication required

**Given** middleware.ts is configured
**When** a request arrives for a buyer route (`(buyer)/*`) without valid session
**Then** the user is redirected to `/login` with a return URL parameter

**Given** middleware.ts is configured
**When** a request arrives for a seller route (`(seller)/*`) without seller role
**Then** the user receives 403 Forbidden

**Given** middleware.ts is configured
**When** a request arrives for admin routes (`(admin)/*`) without admin role
**Then** the user receives 403 Forbidden

**Given** tRPC context is configured
**When** a procedure is defined as `protectedProcedure`
**Then** it requires valid session; `sellerProcedure` requires seller role; `adminProcedure` requires admin role

**Given** a public page layout exists (`(public)/layout.tsx`)
**When** a guest visits the site
**Then** they see the header with logo, search icon, and "Увійти" button (no auth-dependent features)
**And** the footer with basic links is visible

### Story 1.4: Seller Registration та Verification Request

As a **продавець**,
I want to register with my business details and submit verification documents,
So that I can start selling on the platform after verification.

**Acceptance Criteria:**

**Given** a visitor is on the seller registration page
**When** they enter email, phone number, and click "Надіслати SMS-код"
**Then** an SMS verification code is sent to the provided phone number

**Given** a visitor has verified their phone
**When** they select "ФОП" and enter FOP details (company name, ЄДРПОУ)
**Then** a seller_profiles record is created with `type: 'fop'` and `verification_status: 'pending'`
**And** the seller_profiles and seller_documents tables are created (Drizzle schema `users.ts`)

**Given** a visitor has verified their phone
**When** they select "Фізична особа" and enter passport details (full name, ID number)
**Then** a seller_profiles record is created with `type: 'individual'` and `verification_status: 'pending'`

**Given** the seller is filling registration
**When** they upload verification documents (photo of FOP certificate or passport)
**Then** documents are uploaded to Cloudflare R2 via `/api/upload/` route
**And** document records are stored in seller_documents table with file URL and upload timestamp

**Given** registration is complete
**When** the seller submits their registration
**Then** they see "Заявка на верифікацію — розглянемо протягом 24-48 годин"
**And** their account is created with role `seller` but `verification_status: 'pending'`

**Given** a seller has pending verification
**When** they access the seller dashboard
**Then** they see a banner "Очікує верифікації" and cannot create listings until verified

**Given** the registration form is submitted
**When** required fields are missing or invalid
**Then** specific inline validation errors are shown (React Hook Form + Zod)

### Story 1.5: Verified Badge та Seller Profile Page

As a **покупець**,
I want to see a seller's verification status and basic profile,
So that I can trust the seller before making a purchase.

**Acceptance Criteria:**

**Given** a seller has `verification_status: 'verified'`
**When** their profile or badge is displayed anywhere on the platform
**Then** a green "✓ Верифікований" badge (SellerBadge component) is shown

**Given** a seller has `verification_status: 'pending'`
**When** their badge is displayed
**Then** a neutral "Очікує верифікації" indicator is shown

**Given** a seller's public profile page exists (`(public)/seller/[sellerId]/page.tsx`)
**When** a visitor navigates to it
**Then** they see: seller name, verification badge, registration date, FOP/PIB (per FR33), and a placeholder for ratings/listings (to be populated in future epics)

**Given** the SellerBadge component is created
**When** rendered with different badge categories
**Then** it correctly displays: "✓ Верифікований · Новий продавець" (0 sales), "✓ Верифікований" (1-19 sales), "✓ Надійний продавець" (20-99 sales, 4.0+), "⭐ Топ-продавець" (100+ sales, 4.8+)
**And** badge calculation logic is in trust service with fallback to basic "Верифікований" when no sales data exists

**Given** the seller profile page is rendered
**When** viewed on any device
**Then** it uses SSR for SEO, semantic HTML, and follows the Sage Modern design system

## Epic 2: Master Catalog та Пошук

Користувачі можуть знаходити та переглядати аромати в каталозі через пошук, фільтри та SEO-оптимізовані сторінки. Включає Master Catalog CRUD + seed (топ-500), PG FTS + pg_trgm search з автокомплітом, фільтри, сортування, SSR/ISR каталог, людські URL, meta-теги, OG, structured data, sitemap, запит на новий аромат.

### Story 2.1: Master Catalog Data Model та Seed

As a **адміністратор**,
I want a Master Catalog with fragrance data seeded with top-500 fragrances,
So that sellers can list products against a standardized catalog from day one.

**Acceptance Criteria:**

**Given** the catalog schema needs to be created
**When** Drizzle schema `catalog.ts` is defined
**Then** tables exist: `master_fragrances` (id, name, brand, slug, concentration, gender, year, perfumer, description, image_url, created_at, updated_at) and `fragrance_notes` (id, fragrance_id, type [top/heart/base], name)
**And** PG FTS index is created on name + brand columns with `pg_trgm` extension enabled

**Given** slug generation is needed
**When** a fragrance is created
**Then** slug is auto-generated as `{brand}-{name}-{concentration}-{volume}` lowercase kebab-case, immutable after creation

**Given** seed data is prepared
**When** `pnpm db:seed` is run
**Then** at least 500 fragrances with complete metadata (name, brand, notes, perfumer, year, concentration) are inserted
**And** an initial admin user is created

**Given** the catalog admin CRUD is needed (FR7)
**When** admin navigates to `(admin)/catalog/`
**Then** they can create, edit, and delete fragrance records with all fields
**And** editing preserves slug immutability (name/brand/slug not editable after creation)

**Given** money values are stored
**When** any price-related data is processed
**Then** all monetary values are stored as integers (kopiykas)

### Story 2.2: Catalog Browse Page з SSR та Grid/List Toggle

As a **покупець**,
I want to browse the fragrance catalog with a modern, fast-loading grid,
So that I can discover fragrances visually or compare them efficiently in a list.

**Acceptance Criteria:**

**Given** a visitor navigates to `/catalog`
**When** the page loads
**Then** it renders via SSR/ISR with LCP < 2.5s
**And** displays a grid of CatalogCard components (2 columns mobile, 3 tablet, 4 desktop)

**Given** the catalog page is loaded
**When** the user toggles Grid/List view
**Then** Grid shows: image (140px) → brand (9px uppercase) → name (Playfair 14px) → price placeholder → seller trust placeholder
**And** List shows: image (110px left) → brand + name + concentration + volume → price + seller inline

**Given** the catalog has many items
**When** the user scrolls
**Then** pagination is implemented (page-based, not infinite scroll — per UX anti-patterns)
**And** URL params reflect current page for shareable links

**Given** the catalog page is rendered
**When** there are no listings yet (cold start)
**Then** Master Catalog items are shown as "Скоро в продажу" (discovery failure UX)
**And** the page never shows an empty state without alternatives

**Given** the catalog page uses skeleton loading
**When** data is being fetched
**Then** shape-matched skeleton components are shown (not generic spinners)

### Story 2.3: Search з Autocomplete

As a **покупець**,
I want to search for fragrances by name or brand with instant suggestions,
So that I can quickly find what I'm looking for.

**Acceptance Criteria:**

**Given** the search bar is in the header
**When** the user types at least 2 characters
**Then** autocomplete suggestions appear within 300ms (debounced)
**And** results are grouped by products and brands

**Given** PostgreSQL FTS + pg_trgm is configured
**When** a search query is submitted
**Then** results include fuzzy matches ("roja burlington" → "Roja Dove Burlington 1819")
**And** results are ranked by relevance

**Given** the search returns results
**When** the user selects a suggestion or submits the query
**Then** they are navigated to the catalog page with search results
**And** the search term is in URL params (`?q=...`) for shareable links

**Given** the search returns no results
**When** the fragrance exists in Master Catalog but has no sellers
**Then** the fragrance card is shown with "Немає в продажу · Повідомити мене" (email capture)
**And** "Схожі аромати" suggestions are displayed

**Given** the search returns no results
**When** the fragrance doesn't exist in Master Catalog
**Then** "Не знайшли? Запропонувати додати" link is shown (FR14)
**And** alternative suggestions from the same brand are displayed

**Given** the search bar is on mobile
**When** the user taps the search icon
**Then** it expands to a full-width input with recent searches (localStorage, 5 items)

### Story 2.4: Filters та Sorting

As a **покупець**,
I want to filter and sort the catalog by brand, price, gender, type, and volume,
So that I can narrow down results to find exactly what I need.

**Acceptance Criteria:**

**Given** the catalog page has filter controls
**When** rendered on mobile
**Then** horizontal scrollable filter pills are shown at the top
**And** tapping a filter opens a bottom sheet with options

**Given** the catalog page has filter controls
**When** rendered on desktop
**Then** a sidebar filter panel is shown with all filter categories expanded

**Given** filters are available
**When** the user selects filters (brand, min/max price, gender [чоловічі/жіночі/унісекс], type [флакон/відливант/мініатюра], volume range, seller rating minimum)
**Then** results update reflecting the active filters
**And** URL search params reflect all active filters (`?brand=Dior&type=decant&minPrice=100`)
**And** active filter count badge is shown, "Скинути фільтри" link is available

**Given** sort options exist
**When** the user selects sort order
**Then** options include: Рекомендовані (default), Ціна ↑, Ціна ↓, Рейтинг, Новинки, ₴/мл
**And** results re-sort accordingly via tRPC query

**Given** filters are applied and the user navigates to a product card
**When** they press back
**Then** filters, scroll position, and sort order are preserved

**Given** filters produce no results
**When** the catalog is empty for the current filter combination
**Then** a helpful message is shown with "Спробуйте змінити фільтри" + CTA to reset

### Story 2.5: SEO та New Fragrance Request

As a **пошукова система та продавець**,
I want public pages to have proper SEO metadata and a way to request new fragrances,
So that the catalog is discoverable via Google and grows organically.

**Acceptance Criteria:**

**Given** public catalog pages exist
**When** rendered
**Then** each page has: `<title>`, `<meta description>`, Open Graph tags (`og:title`, `og:image`, `og:description`), canonical URL
**And** `lang="uk"` is set on `<html>`

**Given** product pages exist (placeholder for Epic 3)
**When** a fragrance page is generated
**Then** Product schema (structured data JSON-LD) is embedded
**And** the URL follows human-readable format: `/dior-sauvage-edp-100ml`

**Given** a sitemap is needed
**When** `/api/sitemap.xml/route.ts` is called
**Then** it dynamically generates a sitemap with all public fragrance URLs
**And** the sitemap auto-updates when new fragrances are added

**Given** `robots.txt` exists in `/public/`
**When** crawlers access it
**Then** it allows indexing of public pages and disallows admin/dashboard routes

**Given** a seller searches Master Catalog and doesn't find their fragrance (FR14)
**When** they click "Запропонувати додати"
**Then** a `fragrance_requests` record is created with: fragrance name, brand, concentration, requester seller_id
**And** the request appears in admin queue (`(admin)/catalog/requests/`)

**Given** OG preview is important for Telegram/Instagram
**When** a catalog or fragrance URL is shared
**Then** Telegram/Instagram renders a rich preview with title, description, and image

## Epic 3: Лістинги продавців та Картки товарів

Продавці можуть виставляти товари, покупці — переглядати детальні картки та порівнювати пропозиції від різних продавців. Включає створення лістингу з Master Catalog, відливанти, б/у товари, edit/deactivate, фото (R2 + CDN), двошарову картку товару (above/below fold), multi-seller view з best offer, обране.

### Story 3.1: Seller Listing Creation з Master Catalog

As a **продавець**,
I want to create product listings by selecting from the Master Catalog,
So that I can start selling quickly without writing product descriptions from scratch.

**Acceptance Criteria:**

**Given** the listings schema needs to be created
**When** Drizzle schema `listings.ts` is defined
**Then** tables exist: `seller_listings` (id, seller_id, fragrance_id, type [bottle/decant/miniature], condition [new/used], volume_ml, remaining_ml, price, quantity, comment, is_active, created_at, updated_at) and `listing_images` (id, listing_id, url, position, created_at)

**Given** a verified seller navigates to `(seller)/listings/new/`
**When** they search the Master Catalog
**Then** autocomplete shows matching fragrances with brand + name + concentration
**And** selecting a fragrance pre-fills: name, brand, image, concentration, notes

**Given** a seller has selected a fragrance
**When** they fill in: type (флакон), condition (новий), volume (100ml), price (285000 kopiykas = 2850₴), quantity (3)
**Then** a `seller_listings` record is created with `is_active: true`
**And** the listing is published and visible in the catalog within ISR revalidation time

**Given** a seller wants to add a decant (FR23)
**When** they select type "відливант" and specify volume (10ml) + price (28000 kopiykas = 280₴)
**Then** the listing is created with `type: 'decant'` and the system calculates ₴/мл automatically

**Given** a seller wants to add a used item (FR24)
**When** they select condition "б/у" and specify remaining volume (40ml out of 50ml)
**Then** the listing is created with `condition: 'used'` and `remaining_ml: 40`

**Given** a listing is created
**When** displayed anywhere in the catalog
**Then** the listing price is formatted as "X XXX ₴" (kopiykas → display format)

### Story 3.2: Listing Management та Photo Upload

As a **продавець**,
I want to edit, deactivate my listings and upload product photos,
So that I can keep my inventory accurate and showcase my products.

**Acceptance Criteria:**

**Given** a seller navigates to `(seller)/listings/`
**When** the page loads
**Then** they see all their listings with: image, name, price, quantity, status (active/inactive), creation date

**Given** a seller clicks "Edit" on a listing (FR25)
**When** they modify price, quantity, or comment
**Then** the changes are saved and reflected immediately
**And** ISR revalidation is triggered for the affected product page

**Given** a seller wants to deactivate a listing (FR25)
**When** they toggle the listing to inactive
**Then** `is_active` is set to `false` and the listing disappears from public catalog
**And** it remains visible in seller's listing management with "Неактивний" badge

**Given** a seller uploads photos (FR30)
**When** they select 1-5 images from their device (including camera on mobile)
**Then** images are uploaded to Cloudflare R2 via `/api/upload/` route
**And** images are processed by sharp (resize to max 1200px, WebP conversion, blur placeholder generation)
**And** `listing_images` records are created with position ordering

**Given** a listing has no seller photos
**When** displayed in catalog or product page
**Then** the Master Catalog default image is used as fallback

**Given** upload validation is needed
**When** a file exceeds 5MB or is not an image format
**Then** a clear error message is shown: "Максимальний розмір 5МБ" or "Підтримуються JPG, PNG, WebP"

### Story 3.3: Product Card Page — Above the Fold

As a **покупець**,
I want to see a product card with all essential info above the fold,
So that I can decide to buy within 30 seconds of landing.

**Acceptance Criteria:**

**Given** a visitor navigates to `(public)/[slug]` (product card page)
**When** the page loads via SSR/ISR
**Then** above the fold (within 698px viewport on iPhone 14 Telegram WebView) shows:
1. Product image carousel (max-height 280px with swipe dots)
2. Brand label (11px uppercase, Dark Sage)
3. Product name (26px Playfair Display 600)
4. ConcentrationPills component (EDT/EDP/Parfum switching)
5. PriceBlock: price (30px Inter 700) + ₴/мл (for decants) + "Найкраща пропозиція" micro-label
6. Stock indicator ("Залишилось 3 з 8" for limited items)
7. TrustBadge: "🛡️ Оплата після перевірки · Повернення 14 днів · Відповідь 48 год"
8. SellerRow: avatar + name + rating + badge + arrow
9. CTA "Купити зараз" (full-width, sage bg, 48px height)
10. "Також продають від X ₴ (N)" collapsed link

**Given** the best offer algorithm runs
**When** multiple sellers have the same fragrance
**Then** default offer = seller with rating ≥ 4.0 (or verified if few sales) with lowest price
**And** "Найкраща пропозиція" label is shown in Emerald

**Given** the product card is on mobile
**When** user scrolls past the CTA button
**Then** StickyBottomBar appears (slide-up animation 200ms) with price + CTA "Купити зараз"
**And** it disappears when scrolling back to the original CTA (IntersectionObserver)

**Given** the product page needs SEO
**When** rendered
**Then** it includes Product schema JSON-LD, OG tags, canonical URL, human-readable slug

### Story 3.4: Product Card Page — Below the Fold та Multi-Seller View

As a **ентузіаст (Андрій)**,
I want to see fragrance notes, perfumer details, and compare all sellers,
So that I can make an informed purchase based on deep knowledge and best value.

**Acceptance Criteria:**

**Given** the product card page is scrolled below the fold
**When** the expert layer is visible
**Then** it shows (in order):
1. EmotionalDescription: Playfair italic 16px + gold border-left ("Теплий, кавовий, ванільний — як кав'ярня взимку")
2. NotesPyramid: верхні → серцеві → базові notes (Accordion, collapsed by default)
3. FragranceMetadata: парфумер, рік, парфумерна група
4. "Також продають" expanded MultiSellerTable
5. Reviews section (placeholder — populated in Epic 7)
6. "Схожі аромати" block (same brand/perfumer from Master Catalog)

**Given** MultiSellerTable is displayed (FR12)
**When** multiple sellers list the same fragrance
**Then** each row shows: seller avatar + name + rating + badge + type (bottle/decant) + volume + price + ₴/мл + "Купити" button
**And** default sort: ₴/мл ascending
**And** sort options: ціна, ₴/мл, рейтинг

**Given** ConcentrationPills are tapped
**When** user switches from EDP to EDT
**Then** the seller list updates to show only sellers with that concentration
**And** price, best offer, and ₴/мл recalculate

**Given** a decant listing is displayed
**When** its price is shown
**Then** ₴/мл is calculated and shown as primary sort metric
**And** a subtle note: "Відливанти готуються продавцем. Рейтинг продавця — ваша головна гарантія"

**Given** NotesPyramid component
**When** rendered
**Then** it shows 3 layers with note labels (ВЕРХНІ НОТИ, СЕРЦЕВІ НОТИ, БАЗОВІ НОТИ) in 10px uppercase + note values separated by gold separators

### Story 3.5: Favorites

As a **покупець**,
I want to save fragrances to my favorites,
So that I can easily find and compare them later.

**Acceptance Criteria:**

**Given** a logged-in buyer views a product card or catalog card
**When** they tap the heart icon
**Then** the fragrance is added to their favorites with a heart scale bounce animation (300ms)
**And** a Server Action `toggleFavorite` creates/removes the record
**And** optimistic update shows the state change immediately

**Given** a guest taps the heart icon
**When** they are not logged in
**Then** they are prompted to login/register (redirect-based, with intent preservation back to the product)

**Given** a buyer navigates to `(buyer)/favorites/`
**When** the page loads
**Then** they see all favorited fragrances in a grid (same CatalogCard component)
**And** if empty: heart animation + "Додайте аромати в обране" + CTA "Перейти до каталогу"

**Given** a fragrance is in favorites but has no active sellers
**When** displayed in favorites
**Then** it shows "Немає в продажу" badge instead of price

## Epic 4: Кошик та Checkout

Покупці можуть оплатити товар через зручний checkout з доставкою Новою Поштою. Включає кошик (Zustand), micro-checkout (bottom sheet), adaptive flow, НП автокомпліт, розрахунок доставки, Monobank payment (card/Apple Pay/Google Pay), 3DS redirect, stock lock.

### Story 4.1: Cart State Management

As a **покупець**,
I want to add products to a cart and manage my selections,
So that I can review my choices before purchasing.

**Acceptance Criteria:**

**Given** the cart needs client-side state
**When** Zustand store `src/stores/cart.ts` is created
**Then** it manages: items (listing_id, seller_id, fragrance_name, price, quantity, volume, type, seller_name, image_url), add/remove/update quantity actions
**And** cart state persists in localStorage across page refreshes

**Given** a buyer clicks "Купити зараз" on a product card
**When** there is only one item and no existing cart
**Then** the adaptive flow triggers micro-checkout (bottom sheet) directly — skipping the cart page

**Given** a buyer adds a second item (or has items in cart already)
**When** they click "Додати в кошик"
**Then** the item is added to cart, a success toast appears ("Додано в кошик"), and cart icon shows item count badge

**Given** the cart drawer (CartDrawer component using Sheet) is opened
**When** the buyer reviews items
**Then** they see each CartItem with: mini image, name, brand, seller name, volume, price, quantity controls (+/-), remove button
**And** items are grouped by seller with delivery cost per seller shown
**And** total is calculated at the bottom

**Given** the buyer changes quantity in cart
**When** they increase beyond available stock
**Then** quantity caps at available amount with toast: "Доступно лише N шт."

### Story 4.2: НП Autocomplete та Delivery Cost

As a **покупець**,
I want to quickly find my Nova Poshta department and see delivery cost,
So that I can complete checkout without manual searching.

**Acceptance Criteria:**

**Given** the checkout form has a city field
**When** the buyer types at least 2 characters
**Then** НП API returns matching cities with debounce 300ms
**And** popular cities are pre-cached in Redis (24h TTL)

**Given** the buyer has selected a city
**When** the department list loads
**Then** НП departments for that city are shown in a searchable combobox
**And** buyer can search by department number or street address within the list

**Given** a city with 100+ departments
**When** the buyer searches
**Then** the list is filterable inline ("Пошук за номером або адресою")

**Given** city and department are selected
**When** delivery cost calculation runs
**Then** НП API returns estimated delivery cost based on package weight (default 0.5kg for perfume)
**And** DeliveryCost component displays: "Доставка Нова Пошта: ~XX ₴"

**Given** НП API is unavailable
**When** the checkout form loads
**Then** fallback: manual text input for "Місто, номер відділення" with warning "Автопідбір тимчасово недоступний"

**Given** the buyer has a saved delivery address from previous order
**When** they open checkout
**Then** city and department are pre-filled from last order

### Story 4.3: Monobank Payment Integration

As a **покупець**,
I want to pay securely with my card or Apple Pay/Google Pay,
So that I can complete the purchase quickly and safely.

**Acceptance Criteria:**

**Given** the orders schema needs to be created
**When** Drizzle schemas `orders.ts` and `payments.ts` are defined
**Then** tables exist: `orders` (id, buyer_id, seller_id, listing_id, status, delivery_city, delivery_department, delivery_cost, total_amount, created_at, updated_at), `order_items` (id, order_id, listing_id, quantity, price_at_purchase, volume_ml), `order_events` (id, order_id, type, data jsonb, created_at), `payments` (id, order_id, monobank_invoice_id, amount, status, created_at), `payment_events` (id, payment_id, type, data jsonb, created_at)

**Given** the buyer clicks "Оплатити X ₴"
**When** payment is initiated
**Then** stock is locked with `SELECT ... FOR UPDATE` in a Drizzle transaction
**And** a BullMQ delayed job `release-stock-reservation` is created (15 min timeout)
**And** Monobank Acquiring API creates an invoice with idempotency key

**Given** Apple Pay / Google Pay is available
**When** the payment method selection renders
**Then** Apple Pay / Google Pay is shown as default (primary) option
**And** "Оплатити карткою" is shown as secondary option

**Given** the buyer proceeds with payment
**When** 3DS challenge is required
**Then** redirect-based 3DS flow is used (works in Telegram/Instagram WebView)
**And** after 3DS, buyer is redirected back to the checkout result page

**Given** Monobank sends payment webhook to `/api/webhooks/monobank/route.ts`
**When** webhook is received with valid signature
**Then** payment status is updated, `payment_events` record is created
**And** if successful: order is created with status `pending_confirmation`, stock is decremented, stock release job is cancelled
**And** internal event `order.created` is emitted

**Given** payment fails
**When** the bank declines the transaction
**Then** specific error message: "Банк відхилив транзакцію. Спробуйте іншу картку"
**And** Apple Pay fail → automatic fallback "Оплатити карткою" in the same view
**And** stock lock is released

**Given** the payment form is submitted
**When** card data is entered
**Then** card data is processed by Monobank only (never stored on platform — NFR10)

### Story 4.4: Checkout Flow та Order Confirmation

As a **покупець**,
I want a seamless checkout experience from product to order confirmation,
So that I can complete my purchase in under 2 minutes.

**Acceptance Criteria:**

**Given** a single-item purchase (micro-checkout)
**When** the buyer clicks "Купити зараз" on a product card
**Then** CheckoutSheet (bottom sheet / Vaul drawer on mobile) opens as overlay
**And** contains: ProductSummary (mini image + name + price) → CityInput → NPCombobox → PaymentRadio → PayButton → TrustReminder
**And** the product page remains visible behind the overlay

**Given** a multi-item purchase (cart checkout)
**When** the buyer clicks "Оформити замовлення" from cart
**Then** full checkout page `(public)/checkout/page.tsx` loads
**And** shows order breakdown by seller with individual delivery costs
**And** single payment for total amount

**Given** the buyer is not authenticated
**When** they click "Купити зараз"
**Then** OAuth modal appears with "Продовжити з Google" (primary) + email login
**And** after auth, checkout resumes with product preserved (intent preservation via state param)

**Given** payment succeeds
**When** order is confirmed
**Then** buyer is redirected to `(public)/checkout/success/page.tsx`
**And** page shows: "✅ Замовлення оплачено!", order number, OrderTimeline with first step active ("Продавець отримає сповіщення"), estimated delivery
**And** email confirmation is sent (placeholder — actual sending in Epic 6)

**Given** the checkout renders
**When** viewed on mobile in Telegram WebView
**Then** all interactive elements meet 44x44px touch targets
**And** keyboard appearance uses `visualViewport` API to avoid covering inputs
**And** safe area insets are applied (`env(safe-area-inset-*)`)

**Given** the buyer has completed checkout
**When** they return to the product page
**Then** stock count is updated in real-time (or upon next ISR revalidation)

## Epic 5: Життєвий цикл замовлень та Доставка

Покупці та продавці можуть відстежувати та керувати замовленнями від підтвердження до отримання. Включає списки замовлень buyer/seller, order state machine + event sourcing lite, підтвердження/відхилення, ТТН генерація (НП API), трекінг, BullMQ jobs (SLA, stock release, НП polling), статистику продажів.

### Story 5.1: Buyer Order Dashboard та Tracking

As a **покупець**,
I want to see all my orders with real-time status and tracking,
So that I know exactly where each order is at any moment.

**Acceptance Criteria:**

**Given** a buyer navigates to `(buyer)/orders/`
**When** the page loads
**Then** they see a list of OrderCard components with: order #, product image + name, seller name, date, status badge, total amount
**And** orders are sorted by date descending

**Given** a buyer clicks on an order
**When** `(buyer)/orders/[orderId]/page.tsx` loads
**Then** they see: full order details (items, quantities, prices), OrderTimeline component showing all status events with timestamps, ТТН number (if shipped), НП tracking info inline

**Given** an order has status "Відправлено"
**When** ТТН tracking data is available (FR21)
**Then** TrackingInfo component shows: current location, estimated delivery date, НП department address
**And** tracking data is refreshed via BullMQ `poll-np-tracking` cron job

**Given** OrderStatusBadge component
**When** rendered with different statuses
**Then** it shows: "Очікує підтвердження" (amber), "Підтверджено" (blue), "Відправлено" (green), "В дорозі" (green), "Доставлено" (emerald), "Отримано" (muted), "Скасовано" (red), "Спір" (red)

**Given** an order is in "Очікує підтвердження" and 12+ hours have passed
**When** the buyer views the order
**Then** a "Нагадати продавцю" button is visible (single action, not chat)

### Story 5.2: Seller Order Management

As a **продавець**,
I want to view, confirm, and manage incoming orders,
So that I can process sales efficiently and maintain good standing.

**Acceptance Criteria:**

**Given** a seller navigates to `(seller)/orders/`
**When** the page loads
**Then** they see OrderRow components in a table: #ID, product + buyer name + НП department, status badge, amount, date
**And** "Нові" orders are highlighted at the top

**Given** a new order arrives (FR27)
**When** the seller views order detail `(seller)/orders/[orderId]/page.tsx`
**Then** they see: full order info, buyer delivery address (НП department), OrderActionBar with "Підтвердити" (primary) and "Відхилити" (destructive) buttons

**Given** the seller confirms an order
**When** they click "Підтвердити"
**Then** order status changes to `confirmed`, `order_events` record is created
**And** internal event `order.confirmed` is emitted
**And** SLA timer starts: 48h to ship (BullMQ delayed job `check-ship-sla`)

**Given** the seller rejects an order
**When** they click "Відхилити" and provide a reason
**Then** order status changes to `rejected`, automatic refund is initiated via Monobank
**And** stock is restored, buyer is notified (placeholder for Epic 6)

**Given** seller sales statistics are needed (FR29)
**When** seller navigates to `(seller)/dashboard/`
**Then** SalesStats component shows: total revenue (period), order count (period), selectable period (7d/30d/90d)
**And** stat cards display value + label + change indicator

### Story 5.3: ТТН Generation та Shipment

As a **продавець**,
I want to generate a Nova Poshta ТТН directly from my dashboard,
So that I don't need to visit the НП website separately.

**Acceptance Criteria:**

**Given** an order is confirmed (FR28)
**When** the seller opens the order detail
**Then** TTNGenerator component is shown with pre-filled fields: sender (seller НП data), recipient (buyer city + department from order), weight (default 0.5kg, editable), declared value (order amount)

**Given** the seller fills in ТТН details
**When** they click "Створити ТТН"
**Then** НП API creates a new shipment, returns ТТН number
**And** ТТН is saved to the order record, order status changes to `shipped`
**And** `order_events` record is created with ТТН number
**And** internal event `order.shipped` is emitted with tracking number

**Given** НП API is unavailable
**When** ТТН creation fails
**Then** fallback: manual ТТН input field with label "Введіть ТТН вручну"
**And** seller enters ТТН from НП website, system validates format (14 digits)

**Given** a ТТН is generated
**When** the seller views the order
**Then** they can see the tracking status and a link to print the shipping label

### Story 5.4: Order Lifecycle SLA та Auto-Actions

As a **платформа**,
I want automated SLA enforcement and lifecycle management,
So that orders are processed within expected timeframes and edge cases are handled gracefully.

**Acceptance Criteria:**

**Given** an order is created with status `pending_confirmation`
**When** 24 hours pass without seller confirmation
**Then** BullMQ job `check-confirm-sla` fires, order is auto-cancelled
**And** refund is initiated via Monobank, stock is restored
**And** `order_events` record: "Автоматично скасовано: продавець не підтвердив протягом 24 год"

**Given** an order is confirmed
**When** 48 hours pass without shipment
**Then** BullMQ job `check-ship-sla` fires, admin is notified
**And** buyer sees updated timeline: "Продавець затримує відправку"

**Given** an order has status `delivered` (from НП tracking)
**When** 72 hours pass without buyer confirmation
**Then** BullMQ job auto-confirms the order
**And** order status changes to `completed`, `order_events` record is created

**Given** the order state machine is implemented
**When** any state transition occurs
**Then** an `order_events` record is created (event sourcing lite)
**And** the corresponding internal event is emitted via the typed event bus
**And** only valid transitions are allowed: `pending_confirmation → confirmed → shipped → in_transit → delivered → completed` (plus rejection/cancellation branches)

**Given** a buyer wants to cancel within 1 hour
**When** order status is `pending_confirmation` and < 1 hour since creation
**Then** buyer can cancel, refund is automatic, stock is restored

**Given** BullMQ queues are configured
**When** the application starts
**Then** queues `orders`, `delivery`, `inventory` are registered with workers
**And** Bull Board dashboard is available at admin route for queue monitoring

## Epic 6: Сповіщення

Продавці та покупці отримують своєчасні сповіщення про кожну зміну статусу замовлення. Включає Telegram Bot (продавці), Resend + React Email (покупці), post-purchase email, BullMQ notification queue, template registry + channel routing.

### Story 6.1: Notification Infrastructure та Template Registry

As a **платформа**,
I want a centralized notification system with templates and channel routing,
So that all notifications are consistent, reliable, and dispatched through the right channel.

**Acceptance Criteria:**

**Given** the notification schema needs to be created
**When** Drizzle schema `notifications.ts` is defined
**Then** table `notification_logs` exists (id, recipient_id, channel [email/telegram], template_key, data jsonb, status [pending/sent/failed], error, created_at, sent_at)

**Given** the notification service is implemented (`src/server/services/notification.ts`)
**When** an internal event is emitted (e.g., `order.created`)
**Then** the event handler in `src/server/events/handlers.ts` dispatches a BullMQ job to the `notifications` queue
**And** the job specifies template_key + recipient_id + channel + data

**Given** the BullMQ notification worker processes a job
**When** channel is `email`
**Then** the React Email template is rendered and sent via Resend
**And** `notification_logs` record is updated with status `sent`

**Given** the BullMQ notification worker processes a job
**When** channel is `telegram`
**Then** the message is formatted from template and sent via Telegram Bot API
**And** if Telegram fails → email fallback is queued (NFR27)

**Given** a notification job fails
**When** the worker encounters an error
**Then** BullMQ retries 3 times with exponential backoff (10s, 30s, 90s)
**And** after 3 failures, `notification_logs` is updated with status `failed` + error, Sentry alert fires

### Story 6.2: Seller Telegram Notifications

As a **продавець**,
I want to receive instant Telegram notifications about orders and disputes,
So that I can respond quickly without constantly checking the dashboard.

**Acceptance Criteria:**

**Given** a seller connects their Telegram account
**When** they visit `(seller)/profile/` and click "Підключити Telegram"
**Then** they receive a link to the Telegram bot, confirm connection
**And** their `telegram_chat_id` is stored in `seller_profiles`

**Given** a new order is created (event `order.created`, FR43)
**When** the notification is dispatched
**Then** seller receives Telegram message: "📦 Нове замовлення #{id}! {fragrance_name}, {volume}, {price} ₴. {buyer_city}, НП №{department}. Підтвердіть протягом 24 год."

**Given** an order is confirmed by seller (event `order.confirmed`)
**When** the notification is dispatched
**Then** seller receives Telegram: "✅ Замовлення #{id} підтверджено. Відправте протягом 48 год."

**Given** a dispute is opened (event `dispute.opened`, FR43)
**When** the notification is dispatched
**Then** seller receives Telegram: "⚠️ Спір за замовленням #{id}: {dispute_type}. Відповідайте протягом 48 год."

**Given** the buyer clicks "Нагадати продавцю"
**When** the action is triggered
**Then** seller receives Telegram: "🔔 Покупець очікує відправку замовлення #{id}"
**And** button is disabled for 24h after one reminder

### Story 6.3: Buyer Email Notifications та Post-Purchase

As a **покупець**,
I want to receive email updates about my order status and a review request after delivery,
So that I always know what's happening and can share my experience.

**Acceptance Criteria:**

**Given** an order is confirmed (FR44)
**When** event `order.confirmed` fires
**Then** buyer receives email (React Email template `order-confirmed.tsx`): "Замовлення #{id} підтверджено! Продавець готує відправку."

**Given** an order is shipped (FR44)
**When** event `order.shipped` fires
**Then** buyer receives email (`order-shipped.tsx`): "📦 Замовлення #{id} відправлено! ТТН: {tracking_number}" with inline tracking link

**Given** an order is delivered to НП department (FR44)
**When** event `order.delivered` fires
**Then** buyer receives email (`order-delivered.tsx`): "Замовлення #{id} чекає у НП №{department}. Заберіть протягом 5 днів."

**Given** an order is completed (buyer confirmed receipt, FR45)
**When** 2 days pass after completion
**Then** BullMQ delayed job sends post-purchase email (`review-request.tsx`): "Як вам покупка? Залиште відгук про продавця {seller_name}" with direct link to review form

**Given** React Email templates exist in `emails/` folder
**When** rendered
**Then** all emails use shared `EmailLayout.tsx` with fragrance-app branding (Sage Modern colors, logo)
**And** each email has a clear CTA button (`EmailButton.tsx`)

**Given** post-purchase communication principle ("Тиша = паніка")
**When** 1 hour passes after order creation without any update
**Then** a proactive in-app status update is set on the order: "Продавець отримав ваше замовлення"

## Epic 7: Відгуки та Система довіри

Покупці можуть залишати відгуки, платформа відображає trust signals для побудови впевненості. Включає відгуки (1-5 зірок + текст), розрахунок рейтингу, публічний профіль продавця з ФОП/ПІБ, категоріальні seller badges, Buyer Protection badge.

### Story 7.1: Review Creation та Rating Calculation

As a **покупець**,
I want to leave a review after receiving my order,
So that I can share my experience and help other buyers.

**Acceptance Criteria:**

**Given** the reviews schema needs to be created
**When** Drizzle schema `reviews.ts` is defined
**Then** table `reviews` exists (id, order_id, buyer_id, seller_id, rating [1-5], text, is_visible, created_at)

**Given** a buyer has a completed order (status `completed`)
**When** they navigate to the order detail or click the review CTA from email
**Then** ReviewForm component is shown: StarRating (1-5, interactive) + textarea (text review, optional) + submit button

**Given** the buyer submits a review (FR31)
**When** rating (required) and text (optional) are provided
**Then** a `reviews` record is created with `is_visible: true`
**And** internal event `review.created` is emitted with sellerId and rating

**Given** a review is created
**When** the trust service recalculates seller rating (FR32)
**Then** seller's average rating is updated as arithmetic mean of all visible reviews
**And** ISR on-demand revalidation is triggered for affected product pages and seller profile

**Given** a buyer tries to review the same order twice
**When** they visit the review form
**Then** they see their existing review (read-only) with "Ви вже залишили відгук"

**Given** reviews are displayed on a product card (below the fold) or seller profile
**When** the ReviewList component renders
**Then** it shows: buyer initials avatar + rating stars + text + date, paginated (10 per page)
**And** empty state: "Ще немає відгуків. Будьте першим!"

### Story 7.2: Trust Badges та Seller Public Profile

As a **покупець**,
I want to see trust signals on product cards and seller profiles,
So that I feel confident about the seller before purchasing.

**Acceptance Criteria:**

**Given** the trust service calculates seller badges (`src/server/services/trust.ts`)
**When** a seller's stats change (new review, new sale)
**Then** badge is recalculated based on thresholds:
- 0 sales, verified → "✓ Верифікований · Новий продавець"
- 1-19 sales → "✓ Верифікований · N продажів"
- 20-99 sales, rating 4.0+ → "✓ Надійний продавець · N продажів"
- 100+ sales, rating 4.8+ → "⭐ Топ-продавець · N продажів"

**Given** the SellerBadge component (created in Story 1.5) needs rating data
**When** rendered on product cards, multi-seller table, and seller profile
**Then** it displays the correct category badge + numerical rating as secondary detail (visible on click/tooltip)
**And** rating color follows the scale: 4.5+ (Emerald), 4.0-4.4 (Sage), 3.5-3.9 (Warning), <3.5 (Error)

**Given** the Buyer Protection badge (TrustBadge component)
**When** displayed on product card above the fold
**Then** it shows: "🛡️ Оплата після перевірки · Повернення 14 днів · Відповідь 48 год"
**And** it's the only element with colored background (green gradient) between price and CTA — visual magnet

**Given** a seller's public profile page `(public)/seller/[sellerId]/`
**When** loaded with actual data (FR33)
**Then** it displays: seller name, FOP/PIB (legal requirement), verification badge, rating (stars + count), total sales count, registration date, reviews list, active listings grid

**Given** a seller's trust score drops below threshold (rating < 3.5 or dispute rate > 10%)
**When** the trust service detects this
**Then** an internal flag `needs_review` is set on the seller profile for admin attention

## Epic 8: Суперечки та Вирішення

Покупці можуть відкрити спір при проблемі з замовленням, продавці реагують з доказами, адміністратор виносить фінальне рішення при ескалації. Включає dispute lifecycle, evidence upload (R2), SLA timers, Monobank refund (reverse), admin resolution panel.

### Story 8.1: Dispute Opening та Evidence Submission

As a **покупець**,
I want to open a dispute if there's a problem with my order,
So that the platform can help resolve the issue fairly.

**Acceptance Criteria:**

**Given** the disputes schema needs to be created
**When** Drizzle schema `disputes.ts` is defined
**Then** table `disputes` exists (id, order_id, buyer_id, seller_id, type [counterfeit/damaged/wrong_item/not_as_described], status [open/seller_response/escalated/resolved/closed], buyer_description text, buyer_evidence jsonb [R2 photo URLs], seller_response text, seller_evidence jsonb, resolution text, resolution_type [refund_full/refund_partial/closed_buyer/closed_seller], refund_amount, resolved_by, created_at, updated_at, sla_deadline)

**Given** a buyer has a delivered or completed order (FR34)
**When** they navigate to order detail and click "Відкрити спір"
**Then** DisputeForm is shown: dispute type selector + description textarea (required, min 20 chars) + photo upload (up to 5 photos, each ≤5MB, jpeg/png)

**Given** the buyer submits a dispute
**When** type, description, and at least 1 photo are provided
**Then** a `disputes` record is created with status `open`
**And** photos are uploaded to R2 (`disputes/{disputeId}/`) via presigned URLs
**And** `sla_deadline` is set to `now + 48h`
**And** internal event `dispute.opened` fires → seller Telegram notification

**Given** a buyer tries to open a dispute after 14 days from delivery
**When** they click "Відкрити спір"
**Then** the button is disabled with tooltip: "Термін для відкриття спору минув (14 днів)"

**Given** dispute SLA timer is active (FR36)
**When** DisputeDetail page renders for buyer or seller
**Then** SLA countdown is shown: "Продавець має відповісти протягом {hours}:{minutes}"
**And** timer color: green (>24h), yellow (12-24h), red (<12h)

### Story 8.2: Seller Response та Mutual Resolution

As a **продавець**,
I want to respond to disputes with my position and evidence,
So that I can defend legitimate sales or offer fair resolutions.

**Acceptance Criteria:**

**Given** seller has an open dispute
**When** they navigate to `(seller)/disputes/[disputeId]/`
**Then** they see: order details, buyer complaint (type + description + photos), response form

**Given** seller chooses to Accept (full refund)
**When** they click "Прийняти та повернути кошти"
**Then** dispute status → `resolved`, resolution_type → `refund_full`
**And** Monobank reverse transaction is initiated for full order amount
**And** event `dispute.resolved` fires → buyer email notification
**And** seller rating impact: no penalty for accepted disputes

**Given** seller chooses to Propose partial refund
**When** they enter amount (≤ order total) + explanation
**Then** dispute status → `seller_response`
**And** buyer receives notification with proposal
**And** buyer can Accept (→ refund processed) or Reject (→ can escalate)

**Given** seller chooses to Reject with evidence
**When** they provide response text + up to 5 photos
**Then** dispute status → `seller_response`
**And** buyer receives notification
**And** buyer can Accept seller's position (→ dispute closed) or Escalate to admin

**Given** seller does not respond within 48h SLA
**When** BullMQ SLA worker detects expired deadline
**Then** dispute auto-escalates to admin with flag "seller_no_response"
**And** seller receives Telegram: "⚠️ Спір #{id} ескальовано через відсутність відповіді"

### Story 8.3: Admin Escalation та Refund Processing

As an **адміністратор**,
I want to review escalated disputes and make binding decisions,
So that conflicts are resolved fairly and quickly.

**Acceptance Criteria:**

**Given** a dispute is escalated (FR36)
**When** admin navigates to `(admin)/disputes/`
**Then** escalated disputes are listed sorted by SLA urgency (oldest first)
**And** each row shows: order #{id}, dispute type, buyer name, seller name, time in escalation

**Given** admin opens a dispute detail `(admin)/disputes/[disputeId]/`
**When** the page loads
**Then** admin sees full timeline: order details → buyer complaint + evidence → seller response + evidence → SLA status
**And** both parties' evidence photos are displayed side-by-side for comparison

**Given** admin decides "Refund to buyer" (full or partial)
**When** admin selects resolution type + enters amount (for partial) + resolution note
**Then** Monobank reverse API is called (FR35), `refund_amount` is recorded
**And** dispute status → `resolved`, `resolved_by` → admin id
**And** both parties notified: buyer (email) + seller (Telegram)

**Given** admin decides "Close in seller's favor"
**When** admin provides resolution note
**Then** dispute status → `closed`, resolution_type → `closed_seller`
**And** both parties notified with explanation

**Given** Monobank refund fails (timeout, insufficient funds on merchant)
**When** the reverse transaction returns error
**Then** retry 3 times via BullMQ with exponential backoff
**And** after 3 failures → Sentry alert + admin flag on dispute "refund_failed"
**And** admin manually resolves via Monobank dashboard

## Epic 9: Панель адміністратора

Адміністратори мають повний контроль над платформою: дашборд з метриками, управління користувачами, верифікація продавців, модерація каталогу, моніторинг замовлень, аналітика. Route group `(admin)/` з RBAC middleware.

### Story 9.1: Admin Dashboard та User Management

As an **адміністратор**,
I want a dashboard with key metrics and user management tools,
So that I can monitor platform health and manage users effectively.

**Acceptance Criteria:**

**Given** a user with role `admin` navigates to `(admin)/`
**When** the dashboard loads
**Then** KPI cards are displayed: Замовлення сьогодні/тиждень/місяць, GMV (оборот), Активні спори, Очікують верифікації
**And** data is fetched via tRPC `admin.dashboard.getStats` with server-side authorization

**Given** the admin navigates to `(admin)/users/` (FR40)
**When** the page loads
**Then** a paginated user table is shown: name, email, role, status [active/blocked], registration date, last login
**And** search by name/email + filters by role, status, date range

**Given** admin clicks on a user row
**When** user detail panel opens
**Then** admin sees: profile info, order history, reviews given/received, dispute history
**And** action buttons: Block/Unblock, Warning, Change Role (buyer ↔ seller)

**Given** admin issues a warning to a seller (FR42)
**When** "Попередження" is clicked and admin enters a reason
**Then** a `warnings` record is created (seller_id, reason, created_by, created_at)
**And** seller receives Telegram notification: "⚠️ Ви отримали попередження: {reason}"
**And** warning count is displayed on seller's admin profile card
**And** 3 active warnings trigger automatic suggestion to block

**Given** admin blocks a user (FR42)
**When** "Заблокувати" is clicked and confirmed with a reason
**Then** user status → `blocked`, user's active sessions are invalidated
**And** blocked user sees "Ваш акаунт заблоковано" on next request
**And** user's active listings are hidden from catalog

**Given** a non-admin user tries to access `(admin)/` routes
**When** the middleware checks the session
**Then** the request is redirected to `/` with 403 status

### Story 9.2: Seller Verification та Catalog Moderation

As an **адміністратор**,
I want to verify new sellers and moderate product listings,
So that the marketplace maintains quality and trust.

**Acceptance Criteria:**

**Given** admin navigates to `(admin)/sellers/verification/` (FR37)
**When** the page loads
**Then** pending verification queue is shown: seller name, FOP/PIB, submitted documents, application date
**And** sorted by oldest first (FIFO)

**Given** admin reviews a seller application
**When** they click on a pending seller
**Then** detail view shows: personal info, FOP/PIB registration data, contact details, bank details (masked)
**And** action buttons: "Верифікувати" (approve) / "Відхилити" (reject with reason)

**Given** admin approves a seller (FR37)
**When** "Верифікувати" is clicked
**Then** seller profile `is_verified` → true, `verified_at` → now
**And** seller receives Telegram notification: "✅ Вашу заявку схвалено! Тепер ви можете створювати оголошення."
**And** seller gains access to `(seller)/` routes

**Given** admin rejects a seller
**When** "Відхилити" is clicked with a reason
**Then** seller receives email with rejection reason
**And** seller can re-apply with corrected information

**Given** admin navigates to `(admin)/moderation/listings/` (FR38)
**When** the page loads
**Then** flagged/reported listings are shown in a moderation queue
**And** each item shows: product name, seller, flag reason, reporter, date

**Given** admin reviews a listing
**When** they open a flagged item
**Then** they see: full product details, photos, pricing, flag history
**And** actions: Approve (remove flag), Hide (temporarily), Delete (permanently), Request Edit (notify seller)

**Given** admin navigates to `(admin)/moderation/reviews/` (FR38)
**When** the page loads
**Then** reported reviews are shown in a moderation queue
**And** each item shows: reviewer name, seller name, rating, review text, report reason, date

**Given** admin reviews a flagged review
**When** they open a reported review
**Then** they see: full review text, order details, reporter complaint
**And** actions: Залишити (remove flag), Приховати (set `is_visible: false`), Видалити (hard delete)
**And** hiding/deleting a review triggers seller rating recalculation

**Given** admin navigates to `(admin)/catalog/requests/` (FR39)
**When** the page loads
**Then** pending fragrance requests from sellers (created in Story 2.5) are shown
**And** each item shows: fragrance name, brand, concentration, requesting seller, date

**Given** admin reviews a fragrance request
**When** they open a pending request
**Then** they see: requested fragrance details, seller who submitted, similar existing entries in Master Catalog
**And** actions: Approve (creates new `master_fragrances` record, notifies seller), Reject (with reason, notifies seller), Merge (link to existing entry if duplicate)

### Story 9.3: Order Monitoring та Platform Analytics

As an **адміністратор**,
I want to monitor all orders and see platform analytics,
So that I can identify problems early and track business growth.

**Acceptance Criteria:**

**Given** admin navigates to `(admin)/orders/` (FR39)
**When** the page loads
**Then** all orders are listed with advanced filters: status, date range, seller, buyer, amount range, SLA status
**And** columns: #{id}, date, buyer, seller, amount, status, SLA indicator
**And** SLA violations are highlighted in red

**Given** admin clicks on an order
**When** order detail opens
**Then** full timeline is displayed: created → confirmed → shipped → delivered → completed (or disputed)
**And** admin sees: payment details, delivery tracking, communication log

**Given** admin navigates to `(admin)/analytics/` (FR42)
**When** the page loads with date range selector (default: last 30 days)
**Then** charts are displayed:
- GMV chart (line, daily/weekly/monthly)
- Order volume (bar chart)
- Category distribution (pie chart)
- Top 10 sellers by GMV (table)
- Conversion funnel: visits → product views → add to cart → checkout → completed
- Dispute rate trend

**Given** admin wants to export data
**When** they click "Експорт CSV" on any table/chart
**Then** a CSV file is generated and downloaded with the filtered data
**And** export includes all visible columns + date range in filename

**Given** admin views SLA dashboard section
**When** the section renders
**Then** it shows: orders approaching SLA deadline (next 6h), orders past SLA (violation), average confirmation time, average shipping time
**And** one-click filter to see all SLA-violating orders
