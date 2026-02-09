# Story 6.1: Notification Infrastructure та Template Registry

Status: ready-for-dev

## Story

As a **platform operator**,
I want a centralized notification infrastructure that dispatches messages to email and Telegram channels via a template registry and reliable job queue,
so that buyers and sellers receive timely, consistent notifications about their orders and account activity.

## Acceptance Criteria

1. **Notification Logs Schema** — Drizzle schema `src/server/db/schema/notifications.ts` defines `notification_logs` table: id (uuid PK), recipient_id (FK users), channel (enum: `email`, `telegram`), template_key (text), data (jsonb), status (enum: `pending`, `sent`, `failed`), error (text, nullable), created_at (timestamptz, default now), sent_at (timestamptz, nullable). Indexes on `recipient_id`, `status`, `template_key`.

2. **Notification Service** — `src/server/services/notification.ts` exports `sendNotification({ recipientId, channel, templateKey, data })`. The service creates a `notification_logs` record with status `pending`, then enqueues a BullMQ job to queue `notifications` with payload `{ logId, templateKey, recipientId, channel, data }`.

3. **Event Handlers** — `src/server/events/handlers.ts` registers listeners on the internal event bus for events: `order.created`, `order.confirmed`, `order.shipped`, `order.delivered`, `review.created`, `dispute.opened`. Each handler resolves recipient, channel preference, template_key, and data — then calls `sendNotification()`.

4. **BullMQ Notification Worker** — Worker `src/server/jobs/notification.worker.ts` processes queue `notifications`. For `channel=email`: resolves template via registry → renders React Email component → sends via Resend SDK → updates `notification_logs` status to `sent` + sets `sent_at`. For `channel=telegram`: resolves template → formats plain-text message → sends via Telegram Bot API → updates log.

5. **Telegram Fallback** — If Telegram send fails (bot blocked, chat_id invalid, API error), the worker queues a new fallback job with `channel=email` using the same `template_key` and `data`. The original log is marked `failed` with error message. Fallback only fires once (no infinite loop — check `data.isFallback` flag).

6. **Retry Strategy** — Job failure triggers up to 3 retries with exponential backoff: attempts at +10s, +30s, +90s. After 3 failed attempts, `notification_logs.status` → `failed`, `error` populated with last error message, Sentry alert fired via `Sentry.captureException()`.

7. **Template Registry** — `src/server/services/templates.ts` exports a `templateRegistry` map: `Record<string, { email?: (data) => ReactElement, telegram?: (data) => string }>`. Each template_key maps to channel-specific render functions. Unknown template_key throws `TemplateNotFoundError`.

8. **Notification Queue Config** — Queue `notifications` uses dedicated Redis connection with prefix `notif:`. Default job options: `removeOnComplete: { count: 1000 }`, `removeOnFail: { count: 5000 }`. Worker concurrency: 5.

## Tasks / Subtasks

- [ ] **Task 1: Notification Logs Drizzle Schema** (AC: #1)
  - [ ] Create `src/server/db/schema/notifications.ts`
  - [ ] Define `notificationChannelEnum` pgEnum: `email`, `telegram`
  - [ ] Define `notificationStatusEnum` pgEnum: `pending`, `sent`, `failed`
  - [ ] Define `notification_logs` table:
    ```typescript
    export const notificationLogs = pgTable(
      "notification_logs",
      {
        id: uuid("id").defaultRandom().primaryKey(),
        recipientId: uuid("recipient_id")
          .notNull()
          .references(() => users.id),
        channel: notificationChannelEnum("channel").notNull(),
        templateKey: text("template_key").notNull(),
        data: jsonb("data").notNull().$type<Record<string, unknown>>(),
        status: notificationStatusEnum("status").notNull().default("pending"),
        error: text("error"),
        createdAt: timestamp("created_at", { withTimezone: true })
          .defaultNow()
          .notNull(),
        sentAt: timestamp("sent_at", { withTimezone: true }),
      },
      (table) => ({
        recipientIdx: index("notification_logs_recipient_id_idx").on(
          table.recipientId
        ),
        statusIdx: index("notification_logs_status_idx").on(table.status),
        templateKeyIdx: index("notification_logs_template_key_idx").on(
          table.templateKey
        ),
      })
    );
    ```
  - [ ] Export from schema barrel `src/server/db/schema/index.ts`
  - [ ] Run `pnpm drizzle-kit generate` and `pnpm drizzle-kit migrate`

- [ ] **Task 2: Template Registry** (AC: #7)
  - [ ] Create `src/server/services/templates.ts`
  - [ ] Define `TemplateNotFoundError` extending `Error`
  - [ ] Define `TemplateDefinition` type:

    ```typescript
    export interface TemplateDefinition {
      email?: (data: Record<string, unknown>) => React.ReactElement;
      telegram?: (data: Record<string, unknown>) => string;
    }

    export const templateRegistry: Record<string, TemplateDefinition> = {};
    ```

  - [ ] Implement `getTemplate(templateKey, channel)` → returns render function or throws `TemplateNotFoundError`
  - [ ] Register initial templates (empty stubs, populated in Stories 6.2 and 6.3):
    - `order-created-seller`
    - `order-confirmed-buyer`
    - `order-shipped-buyer`
    - `order-delivered-buyer`
    - `review-request`
    - `dispute-opened-seller`
    - `buyer-reminder-seller`

- [ ] **Task 3: Notification Service** (AC: #2)
  - [ ] Create `src/server/services/notification.ts`
  - [ ] Implement `sendNotification()`:

    ```typescript
    import { db } from "~/server/db";
    import { notificationLogs } from "~/server/db/schema";
    import { notificationsQueue } from "~/server/jobs/queues";

    export interface SendNotificationParams {
      recipientId: string;
      channel: "email" | "telegram";
      templateKey: string;
      data: Record<string, unknown>;
    }

    export async function sendNotification(params: SendNotificationParams) {
      const [log] = await db
        .insert(notificationLogs)
        .values({
          recipientId: params.recipientId,
          channel: params.channel,
          templateKey: params.templateKey,
          data: params.data,
          status: "pending",
        })
        .returning();

      await notificationsQueue.add("send-notification", {
        logId: log.id,
        templateKey: params.templateKey,
        recipientId: params.recipientId,
        channel: params.channel,
        data: params.data,
      });

      return log;
    }
    ```

  - [ ] Add Zod schema for `SendNotificationParams` validation

- [ ] **Task 4: Notifications BullMQ Queue** (AC: #8)
  - [ ] Add to `src/server/jobs/queues.ts`:
    ```typescript
    export const notificationsQueue = new Queue("notifications", {
      connection: redis,
      prefix: "notif",
      defaultJobOptions: {
        removeOnComplete: { count: 1000 },
        removeOnFail: { count: 5000 },
        attempts: 3,
        backoff: {
          type: "custom",
        },
      },
    });
    ```
  - [ ] Implement custom backoff strategy: attempt 1 → 10s, attempt 2 → 30s, attempt 3 → 90s:
    ```typescript
    // In worker config
    settings: {
      backoffStrategy: (attemptsMade: number) => {
        const delays = [10_000, 30_000, 90_000];
        return delays[attemptsMade - 1] ?? 90_000;
      },
    }
    ```

- [ ] **Task 5: Notification Worker** (AC: #4, #5, #6)
  - [ ] Create `src/server/jobs/notification.worker.ts`
  - [ ] Worker processes `send-notification` jobs:

    ```typescript
    import { Worker } from "bullmq";
    import { redis } from "~/server/lib/redis";
    import { getTemplate } from "~/server/services/templates";
    import { sendEmail } from "~/server/lib/resend";
    import { sendTelegramMessage } from "~/server/lib/telegram";
    import { db } from "~/server/db";
    import { notificationLogs } from "~/server/db/schema";
    import { eq } from "drizzle-orm";
    import * as Sentry from "@sentry/nextjs";

    const notificationWorker = new Worker(
      "notifications",
      async (job) => {
        const { logId, templateKey, recipientId, channel, data } = job.data;
        const template = getTemplate(templateKey, channel);

        if (channel === "email") {
          const emailHtml = template(data); // React Email render
          const recipientEmail = await getRecipientEmail(recipientId);
          await sendEmail({
            to: recipientEmail,
            subject: data.subject,
            react: emailHtml,
          });
        } else if (channel === "telegram") {
          const message = template(data); // plain text
          const chatId = await getRecipientTelegramChatId(recipientId);
          if (!chatId) throw new Error("No telegram_chat_id for recipient");
          await sendTelegramMessage(chatId, message);
        }

        // Mark as sent
        await db
          .update(notificationLogs)
          .set({ status: "sent", sentAt: new Date() })
          .where(eq(notificationLogs.id, logId));
      },
      {
        connection: redis,
        prefix: "notif",
        concurrency: 5,
        settings: {
          backoffStrategy: (attemptsMade: number) => {
            const delays = [10_000, 30_000, 90_000];
            return delays[attemptsMade - 1] ?? 90_000;
          },
        },
      }
    );
    ```

  - [ ] On job `failed` event (after all retries exhausted):

    ```typescript
    notificationWorker.on("failed", async (job, err) => {
      if (job && job.attemptsMade >= 3) {
        // Mark log as failed
        await db
          .update(notificationLogs)
          .set({ status: "failed", error: err.message })
          .where(eq(notificationLogs.id, job.data.logId));

        // Sentry alert
        Sentry.captureException(err, {
          extra: { jobData: job.data, attempts: job.attemptsMade },
        });

        // Telegram fallback → email
        if (job.data.channel === "telegram" && !job.data.data.isFallback) {
          await notificationsQueue.add("send-notification", {
            ...job.data,
            channel: "email",
            data: { ...job.data.data, isFallback: true },
          });
        }
      }
    });
    ```

- [ ] **Task 6: Event Handlers** (AC: #3)
  - [ ] Create `src/server/events/handlers.ts`
  - [ ] Import `eventBus` from `src/server/events/bus.ts`
  - [ ] Register handlers:

    ```typescript
    import { eventBus } from "./bus";
    import { sendNotification } from "~/server/services/notification";
    import { db } from "~/server/db";
    import { sellerProfiles } from "~/server/db/schema";
    import { eq } from "drizzle-orm";

    export function registerNotificationHandlers() {
      eventBus.on("order.created", async (data) => {
        const sellerProfile = await db.query.sellerProfiles.findFirst({
          where: eq(sellerProfiles.userId, data.sellerId),
        });
        const channel = sellerProfile?.telegramChatId ? "telegram" : "email";
        await sendNotification({
          recipientId: data.sellerId,
          channel,
          templateKey: "order-created-seller",
          data: { orderId: data.orderId, ...data },
        });
      });

      eventBus.on("order.confirmed", async (data) => {
        await sendNotification({
          recipientId: data.buyerId,
          channel: "email",
          templateKey: "order-confirmed-buyer",
          data,
        });
      });

      eventBus.on("order.shipped", async (data) => {
        await sendNotification({
          recipientId: data.buyerId,
          channel: "email",
          templateKey: "order-shipped-buyer",
          data,
        });
      });

      eventBus.on("order.delivered", async (data) => {
        await sendNotification({
          recipientId: data.buyerId,
          channel: "email",
          templateKey: "order-delivered-buyer",
          data,
        });
      });

      eventBus.on("dispute.opened", async (data) => {
        const sellerProfile = await db.query.sellerProfiles.findFirst({
          where: eq(sellerProfiles.userId, data.sellerId),
        });
        const channel = sellerProfile?.telegramChatId ? "telegram" : "email";
        await sendNotification({
          recipientId: data.sellerId,
          channel,
          templateKey: "dispute-opened-seller",
          data,
        });
      });
    }
    ```

  - [ ] Call `registerNotificationHandlers()` during server bootstrap (e.g. in `src/server/init.ts` or `instrumentation.ts`)

- [ ] **Task 7: Extend Event Bus Types** (AC: #3)
  - [ ] Update `src/server/events/types.ts` to include all notification-relevant events:

    ```typescript
    export interface OrderEvents {
      "order.created": {
        orderId: string;
        buyerId: string;
        sellerId: string;
        amount: number;
        fragranceName: string;
        volume: string;
        buyerCity: string;
        npDepartment: string;
      };
      "order.confirmed": { orderId: string; sellerId: string; buyerId: string };
      "order.shipped": {
        orderId: string;
        buyerId: string;
        trackingNumber: string;
      };
      "order.delivered": {
        orderId: string;
        buyerId: string;
        npDepartment: string;
      };
      "order.completed": {
        orderId: string;
        buyerId: string;
        sellerId: string;
        sellerName: string;
      };
      "order.cancelled": { orderId: string; reason: string };
      "order.rejected": { orderId: string; buyerId: string; sellerId: string };
    }

    export interface ReviewEvents {
      "review.created": {
        reviewId: string;
        orderId: string;
        sellerId: string;
        rating: number;
      };
    }

    export interface DisputeEvents {
      "dispute.opened": {
        disputeId: string;
        orderId: string;
        sellerId: string;
        disputeType: string;
      };
    }

    export type AppEvents = OrderEvents &
      PaymentEvents &
      ReviewEvents &
      DisputeEvents;
    ```

- [ ] **Task 8: Resend Email Client** (AC: #4)
  - [ ] Create `src/server/lib/resend.ts`:

    ```typescript
    import { Resend } from "resend";
    import { render } from "@react-email/render";
    import type { ReactElement } from "react";

    const resend = new Resend(process.env.RESEND_API_KEY);

    export interface SendEmailParams {
      to: string;
      subject: string;
      react: ReactElement;
    }

    export async function sendEmail({ to, subject, react }: SendEmailParams) {
      const { error } = await resend.emails.send({
        from: "ScentMarket <noreply@scentmarket.ua>",
        to,
        subject,
        react,
      });

      if (error) {
        throw new Error(`Resend error: ${error.message}`);
      }
    }
    ```

  - [ ] Add `RESEND_API_KEY` to `.env.example`

- [ ] **Task 9: Helper Utilities** (AC: #4, #5)
  - [ ] Add `getRecipientEmail(userId)` helper — queries `users` table for email
  - [ ] Add `getRecipientTelegramChatId(userId)` helper — queries `seller_profiles` for `telegram_chat_id`
  - [ ] Both helpers in `src/server/services/notification.ts`

- [ ] **Task 10: Verification** (AC: all)
  - [ ] `notification_logs` table created in DB after migration
  - [ ] `sendNotification()` creates log + enqueues BullMQ job
  - [ ] Worker processes email job → renders template → sends via Resend → updates log to `sent`
  - [ ] Worker processes telegram job → formats message → sends via Bot API → updates log
  - [ ] Telegram failure → fallback email job enqueued with `isFallback: true`
  - [ ] Fallback email failure does NOT create another fallback (no loop)
  - [ ] Retry backoff: 10s → 30s → 90s
  - [ ] After 3 failures → log status `failed` + error + Sentry alert
  - [ ] Unknown template_key → throws `TemplateNotFoundError`
  - [ ] Event handlers registered and fire on event bus emit
  - [ ] `pnpm build` passes
  - [ ] `pnpm lint` passes

## Dev Notes

### Architecture Flow

```
Internal Event Bus (in-process)
  │
  ├─ order.created ──► handlers.ts ──► sendNotification()
  ├─ order.confirmed ─► handlers.ts ──► sendNotification()
  ├─ order.shipped ───► handlers.ts ──► sendNotification()
  └─ ...
                                            │
                                            ▼
                                  notification_logs (DB)
                                  status: pending
                                            │
                                            ▼
                                  BullMQ: notifications queue
                                            │
                                            ▼
                                  notification.worker.ts
                                    ├─ email → React Email render → Resend
                                    └─ telegram → format text → Telegram Bot API
                                            │
                                            ▼
                                  notification_logs (DB)
                                  status: sent | failed
```

### Template Registry Pattern

```typescript
// src/server/services/templates.ts
import type { ReactElement } from "react";

export interface TemplateDefinition {
  email?: (data: Record<string, unknown>) => ReactElement;
  telegram?: (data: Record<string, unknown>) => string;
}

export class TemplateNotFoundError extends Error {
  constructor(templateKey: string, channel: string) {
    super(`Template "${templateKey}" not found for channel "${channel}"`);
    this.name = "TemplateNotFoundError";
  }
}

export const templateRegistry: Record<string, TemplateDefinition> = {};

export function registerTemplate(key: string, definition: TemplateDefinition) {
  templateRegistry[key] = definition;
}

export function getTemplate(
  templateKey: string,
  channel: "email" | "telegram"
): (data: Record<string, unknown>) => ReactElement | string {
  const definition = templateRegistry[templateKey];
  if (!definition) throw new TemplateNotFoundError(templateKey, channel);

  const renderer = definition[channel];
  if (!renderer) throw new TemplateNotFoundError(templateKey, channel);

  return renderer;
}
```

### Worker Error Handling Pattern

```typescript
// CORRECT: Check attemptsMade in failed handler
notificationWorker.on("failed", async (job, err) => {
  if (!job) return;

  // Only mark as final failure after ALL retries exhausted
  if (job.attemptsMade >= 3) {
    await db
      .update(notificationLogs)
      .set({ status: "failed", error: err.message })
      .where(eq(notificationLogs.id, job.data.logId));

    Sentry.captureException(err, {
      tags: { service: "notification", channel: job.data.channel },
      extra: { jobData: job.data, attempts: job.attemptsMade },
    });
  }
});

// WRONG: Marking as failed on first attempt
```

### Telegram Fallback — No Infinite Loop

```typescript
// In worker failed handler
if (job.data.channel === "telegram" && !job.data.data.isFallback) {
  // Queue email fallback
  await notificationsQueue.add("send-notification", {
    logId: newLogId, // create a NEW log record for fallback
    templateKey: job.data.templateKey,
    recipientId: job.data.recipientId,
    channel: "email",
    data: { ...job.data.data, isFallback: true },
  });
}
// If isFallback is true and email also fails → just mark failed, no more fallbacks
```

### Anti-Patterns to Avoid

1. **Never send notifications synchronously in request handlers** — Always dispatch via BullMQ job. The event handler → `sendNotification()` → BullMQ flow ensures non-blocking behavior.
2. **Never retry infinitely** — Hard cap at 3 attempts. After that, log failure + Sentry.
3. **Never create a Telegram→Email→Telegram fallback loop** — Check `isFallback` flag before queueing fallback.
4. **Never hardcode template content in the worker** — Use the template registry. Worker is channel-aware but content-agnostic.
5. **Never skip the notification_logs record** — Every notification attempt must have a log for auditability.
6. **Never block on Resend/Telegram API calls in the main request** — These are async via BullMQ worker only.
7. **Never expose recipient email/chat_id in job data** — Resolve at send time from DB using `recipientId`.

### Environment Variables Required

```env
RESEND_API_KEY=re_xxxxxxxxxxxx
TELEGRAM_BOT_TOKEN=123456:ABC-DEF1234ghIkl-zyx57W2v1u123ew11
SENTRY_DSN=https://examplePublicKey@o0.ingest.sentry.io/0
```

### Dependencies

- **New:** `resend`, `@react-email/render`, `@react-email/components`
- **Existing:** `bullmq`, `ioredis`, `drizzle-orm`, `@sentry/nextjs`, `zod`
- **Depends on:** Story 4.3 (event bus, BullMQ queues setup), Story 1.1 (project scaffold, DB connection)
- **Depended on by:** Story 6.2 (Telegram templates), Story 6.3 (Email templates)

### File Structure

```
src/server/db/schema/notifications.ts     — notification_logs table
src/server/services/notification.ts       — sendNotification(), helpers
src/server/services/templates.ts          — template registry
src/server/events/handlers.ts             — event → notification dispatch
src/server/events/types.ts                — extended event types
src/server/jobs/notification.worker.ts    — BullMQ worker
src/server/jobs/queues.ts                 — notifications queue (addition)
src/server/lib/resend.ts                  — Resend email client
```

---

## Dev Agent Record

### Implementation Notes

<!-- Agent fills during implementation -->

### Deviations from Plan

<!-- Document any changes from the original story -->

### Open Issues / Follow-ups

<!-- Track items discovered during implementation -->
