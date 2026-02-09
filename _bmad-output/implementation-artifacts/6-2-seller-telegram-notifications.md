# Story 6.2: Seller Telegram Notifications

Status: ready-for-dev

## Story

As a **seller**,
I want to receive Telegram notifications about new orders, confirmations, disputes, and buyer reminders,
so that I can respond quickly to business events without constantly checking the web dashboard.

## Acceptance Criteria

1. **Telegram Bot Client** — `src/server/lib/telegram.ts` wraps Telegram Bot API with `sendTelegramMessage(chatId, text, options?)`. Uses `TELEGRAM_BOT_TOKEN` env var. Supports `parse_mode: 'HTML'` for basic formatting. Handles API errors with typed error responses.

2. **Connect Telegram Flow** — Route `(seller)/profile/page.tsx` shows a "Підключити Telegram" button. Button links to `https://t.me/{BOT_USERNAME}?start={connectionToken}`. After user starts the bot, the bot webhook receives `/start {connectionToken}` → validates token → stores `telegram_chat_id` in `seller_profiles`. UI updates to show "Telegram підключено ✓" with option "Відключити".

3. **Connection Token** — Generated as `crypto.randomUUID()`, stored in Redis with key `tg-connect:{token}` → `{ sellerId }` and TTL 15 minutes. After successful connection, token is deleted from Redis.

4. **Order Created Notification** — Event `order.created` → Telegram message to seller: `"📦 Нове замовлення #{id}!\n{fragrance_name}, {volume}, {price} ₴.\n{buyer_city}, НП №{department}.\nПідтвердіть протягом 24 год."` Price formatted from kopiykas to UAH.

5. **Order Confirmed Notification** — Event `order.confirmed` → Telegram message to seller: `"✅ Замовлення #{id} підтверджено.\nВідправте протягом 48 год."`

6. **Dispute Opened Notification** — Event `dispute.opened` → Telegram message to seller: `"⚠️ Спір за замовленням #{id}: {dispute_type}.\nВідповідайте протягом 48 год."`

7. **Buyer Reminder Notification** — Buyer clicks "Нагадати продавцю" → Telegram message to seller: `"🔔 Покупець очікує відправку замовлення #{id}"`. Button disabled for 24 hours after last press (cooldown stored per order in Redis).

8. **Disconnect Telegram** — Seller clicks "Відключити Telegram" → `telegram_chat_id` set to NULL in `seller_profiles`. Future notifications fall back to email channel.

## Tasks / Subtasks

- [ ] **Task 1: Telegram Bot API Client** (AC: #1)
  - [ ] Create `src/server/lib/telegram.ts`
  - [ ] Implement `sendTelegramMessage(chatId, text, options?)`:

    ```typescript
    const TELEGRAM_API = `https://api.telegram.org/bot${process.env.TELEGRAM_BOT_TOKEN}`;

    export interface TelegramSendOptions {
      parseMode?: "HTML" | "MarkdownV2";
      replyMarkup?: Record<string, unknown>;
    }

    export async function sendTelegramMessage(
      chatId: string,
      text: string,
      options?: TelegramSendOptions
    ): Promise<void> {
      const response = await fetch(`${TELEGRAM_API}/sendMessage`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          chat_id: chatId,
          text,
          parse_mode: options?.parseMode ?? "HTML",
          reply_markup: options?.replyMarkup,
        }),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new TelegramApiError(
          error.description ?? "Unknown Telegram error",
          error.error_code
        );
      }
    }
    ```

  - [ ] Define `TelegramApiError` class extending `Error` with `errorCode` field
  - [ ] Add `TELEGRAM_BOT_TOKEN` and `TELEGRAM_BOT_USERNAME` to `.env.example`

- [ ] **Task 2: Telegram Connection Token** (AC: #3)
  - [ ] Add to `src/server/services/telegram-connect.ts`:

    ```typescript
    import { randomUUID } from "crypto";
    import { redis } from "~/server/lib/redis";

    const TOKEN_PREFIX = "tg-connect:";
    const TOKEN_TTL = 15 * 60; // 15 minutes

    export async function createConnectionToken(
      sellerId: string
    ): Promise<string> {
      const token = randomUUID();
      await redis.set(
        `${TOKEN_PREFIX}${token}`,
        JSON.stringify({ sellerId }),
        "EX",
        TOKEN_TTL
      );
      return token;
    }

    export async function validateConnectionToken(
      token: string
    ): Promise<{ sellerId: string } | null> {
      const data = await redis.get(`${TOKEN_PREFIX}${token}`);
      if (!data) return null;
      await redis.del(`${TOKEN_PREFIX}${token}`);
      return JSON.parse(data);
    }
    ```

- [ ] **Task 3: Telegram Bot Webhook Handler** (AC: #2, #3)
  - [ ] Create `src/app/api/webhooks/telegram/route.ts`
  - [ ] Handle `/start {connectionToken}` command:

    ```typescript
    import { NextRequest, NextResponse } from "next/server";
    import { validateConnectionToken } from "~/server/services/telegram-connect";
    import { db } from "~/server/db";
    import { sellerProfiles } from "~/server/db/schema";
    import { eq } from "drizzle-orm";
    import { sendTelegramMessage } from "~/server/lib/telegram";

    export async function POST(req: NextRequest) {
      const body = await req.json();
      const message = body.message;

      if (!message?.text) return NextResponse.json({ ok: true });

      const chatId = String(message.chat.id);

      if (message.text.startsWith("/start ")) {
        const token = message.text.replace("/start ", "").trim();
        const connection = await validateConnectionToken(token);

        if (!connection) {
          await sendTelegramMessage(
            chatId,
            "❌ Посилання недійсне або застаріло. Спробуйте ще раз у профілі."
          );
          return NextResponse.json({ ok: true });
        }

        await db
          .update(sellerProfiles)
          .set({ telegramChatId: chatId })
          .where(eq(sellerProfiles.userId, connection.sellerId));

        await sendTelegramMessage(
          chatId,
          "✅ Telegram успішно підключено! Ви отримуватимете сповіщення про замовлення."
        );
        return NextResponse.json({ ok: true });
      }

      return NextResponse.json({ ok: true });
    }
    ```

  - [ ] Register webhook URL with Telegram via `setWebhook` API (document in Dev Notes)

- [ ] **Task 4: Seller Profile — Connect/Disconnect UI** (AC: #2, #8)
  - [ ] Update `src/app/(seller)/profile/page.tsx`
  - [ ] Add "Сповіщення" section with Telegram connection status
  - [ ] If `telegram_chat_id` is null → show "Підключити Telegram" button:
    - On click: call `telegram.createConnectionLink` tRPC mutation → returns deep link URL
    - Open deep link in new tab/redirect: `https://t.me/{BOT_USERNAME}?start={token}`
    - Poll or use WebSocket to detect when `telegram_chat_id` becomes non-null
    - Show "Очікуємо підтвердження..." loading state
  - [ ] If `telegram_chat_id` is set → show "Telegram підключено ✓" + "Відключити" button
  - [ ] Disconnect button → `telegram.disconnect` tRPC mutation → sets `telegram_chat_id` to NULL

- [ ] **Task 5: Telegram tRPC Procedures** (AC: #2, #8)
  - [ ] Create `src/server/api/routers/telegram.ts`
  - [ ] `telegram.createConnectionLink` — mutation, seller-only:
    ```typescript
    createConnectionLink: protectedProcedure.mutation(async ({ ctx }) => {
      // Verify user is seller
      const token = await createConnectionToken(ctx.session.user.id);
      const botUsername = process.env.TELEGRAM_BOT_USERNAME;
      return { url: `https://t.me/${botUsername}?start=${token}` };
    });
    ```
  - [ ] `telegram.disconnect` — mutation, seller-only:
    ```typescript
    disconnect: protectedProcedure.mutation(async ({ ctx }) => {
      await db
        .update(sellerProfiles)
        .set({ telegramChatId: null })
        .where(eq(sellerProfiles.userId, ctx.session.user.id));
    });
    ```
  - [ ] `telegram.getStatus` — query, returns `{ connected: boolean }`
  - [ ] Register router in `src/server/api/root.ts`

- [ ] **Task 6: Seller Telegram Templates** (AC: #4, #5, #6, #7)
  - [ ] Register templates in `src/server/services/templates.ts`:

    ```typescript
    import { formatUAH } from "~/lib/format";

    registerTemplate("order-created-seller", {
      telegram: (data) =>
        `📦 Нове замовлення #${data.orderId}!\n` +
        `${data.fragranceName}, ${data.volume}, ${formatUAH(data.price as number)} ₴.\n` +
        `${data.buyerCity}, НП №${data.npDepartment}.\n` +
        `Підтвердіть протягом 24 год.`,
    });

    registerTemplate("order-confirmed-seller", {
      telegram: (data) =>
        `✅ Замовлення #${data.orderId} підтверджено.\n` +
        `Відправте протягом 48 год.`,
    });

    registerTemplate("dispute-opened-seller", {
      telegram: (data) =>
        `⚠️ Спір за замовленням #${data.orderId}: ${data.disputeType}.\n` +
        `Відповідайте протягом 48 год.`,
    });

    registerTemplate("buyer-reminder-seller", {
      telegram: (data) =>
        `🔔 Покупець очікує відправку замовлення #${data.orderId}`,
    });
    ```

- [ ] **Task 7: Buyer Reminder with 24h Cooldown** (AC: #7)
  - [ ] Add tRPC mutation `order.sendSellerReminder`:

    ```typescript
    sendSellerReminder: protectedProcedure
      .input(z.object({ orderId: z.string().uuid() }))
      .mutation(async ({ ctx, input }) => {
        // 1. Verify order belongs to buyer, status = confirmed
        // 2. Check Redis cooldown key
        const cooldownKey = `reminder-cooldown:${input.orderId}`;
        const existing = await redis.get(cooldownKey);
        if (existing) {
          throw new TRPCError({
            code: "TOO_MANY_REQUESTS",
            message:
              "Нагадування вже надіслано. Повторити можна через 24 години.",
          });
        }

        // 3. Set cooldown (24h)
        await redis.set(cooldownKey, "1", "EX", 24 * 60 * 60);

        // 4. Send notification
        await sendNotification({
          recipientId: order.sellerId,
          channel: sellerProfile.telegramChatId ? "telegram" : "email",
          templateKey: "buyer-reminder-seller",
          data: { orderId: order.id },
        });
      });
    ```

  - [ ] UI: "Нагадати продавцю" button in buyer order detail
  - [ ] Button disabled when cooldown active (check via `order.getReminderCooldown` query)
  - [ ] Disabled text: "Нагадування надіслано" with countdown or just grayed out

- [ ] **Task 8: Add telegram_chat_id to Seller Profiles** (AC: #2)
  - [ ] Add column to `seller_profiles` schema if not already present:
    ```typescript
    telegramChatId: text('telegram_chat_id'),
    ```
  - [ ] Run migration

- [ ] **Task 9: Verification** (AC: all)
  - [ ] Telegram Bot API client sends messages successfully
  - [ ] Connection flow: generate token → open bot → `/start` → `telegram_chat_id` saved
  - [ ] Expired token (>15 min) → error message sent to user
  - [ ] Disconnect: `telegram_chat_id` set to NULL, future notifs go to email
  - [ ] Order created → seller receives Telegram message with correct format
  - [ ] Order confirmed → seller receives Telegram message
  - [ ] Dispute opened → seller receives Telegram message
  - [ ] Buyer reminder → seller receives Telegram message, button disabled 24h
  - [ ] Reminder cooldown: second press within 24h → error toast
  - [ ] Seller without Telegram → notifications fall back to email
  - [ ] `pnpm build` passes
  - [ ] `pnpm lint` passes

## Dev Notes

### Telegram Bot Setup

Before development, the bot must be created via [@BotFather](https://t.me/BotFather):

1. `/newbot` → choose name and username
2. Copy the token to `TELEGRAM_BOT_TOKEN`
3. Set webhook: `POST https://api.telegram.org/bot{TOKEN}/setWebhook` with body:
   ```json
   {
     "url": "https://your-domain.com/api/webhooks/telegram",
     "allowed_updates": ["message"]
   }
   ```
4. For local dev, use ngrok tunnel and set webhook to tunnel URL

### Telegram Bot API Reference

```typescript
// Send message
// POST https://api.telegram.org/bot{TOKEN}/sendMessage
{
  chat_id: "123456789",
  text: "📦 Нове замовлення #42!",
  parse_mode: "HTML"  // supports <b>, <i>, <a href="">, <code>
}

// Response on success
{ ok: true, result: { message_id: 123, ... } }

// Response on error
{ ok: false, error_code: 403, description: "Forbidden: bot was blocked by the user" }
```

### Common Telegram Errors

| error_code | description                 | Action                                             |
| ---------- | --------------------------- | -------------------------------------------------- |
| 403        | Bot was blocked by the user | Set `telegram_chat_id` to NULL, fallback to email  |
| 400        | Bad Request: chat not found | Set `telegram_chat_id` to NULL, fallback to email  |
| 429        | Too Many Requests           | Respect `retry_after` header, BullMQ handles retry |

### Connection Token Flow

```
Seller Profile UI
  │
  ├─ Click "Підключити Telegram"
  │    │
  │    ▼
  │  tRPC: telegram.createConnectionLink
  │    │
  │    ├─ Generate UUID token
  │    ├─ Store in Redis: tg-connect:{token} → { sellerId }, TTL 15m
  │    └─ Return: https://t.me/BotUsername?start={token}
  │
  ├─ User opens link → starts bot → sends /start {token}
  │    │
  │    ▼
  │  Telegram Webhook → /api/webhooks/telegram
  │    │
  │    ├─ Validate token from Redis
  │    ├─ Store chat_id in seller_profiles
  │    ├─ Delete token from Redis
  │    └─ Send confirmation message to user
  │
  └─ UI polls telegram.getStatus → shows "Підключено ✓"
```

### Buyer Reminder Cooldown

```typescript
// Redis key pattern
`reminder-cooldown:${orderId}`; // value: "1", TTL: 86400 (24h)

// Check if button should be disabled
const cooldownKey = `reminder-cooldown:${orderId}`;
const ttl = await redis.ttl(cooldownKey);
// ttl > 0 → button disabled, show remaining time
// ttl <= 0 → button enabled
```

### Message Formatting

```typescript
// CORRECT — price from kopiykas
const price = formatUAH(125000); // "1250.00"
// Message: "125000 ₴" ← WRONG
// Message: "1250.00 ₴" ← CORRECT

// CORRECT — short department format
const dept = "НП №5"; // not full address in notification
```

### Anti-Patterns to Avoid

1. **Never store the bot token in client-side code** — `TELEGRAM_BOT_TOKEN` is server-only, no `NEXT_PUBLIC_` prefix.
2. **Never send Telegram messages synchronously in request handlers** — Always via BullMQ notification queue.
3. **Never retry a blocked bot infinitely** — If 403 received, set `telegram_chat_id` to NULL and fallback to email.
4. **Never create connection tokens without TTL** — Always set 15-minute expiry in Redis.
5. **Never skip webhook signature validation in production** — Telegram supports setting a secret token via `setWebhook` — use it.
6. **Never allow reminder spam** — 24h cooldown per order is enforced server-side via Redis TTL.
7. **Never expose seller's telegram_chat_id to buyers** — Chat ID is internal, never returned in any public API.

### Environment Variables Required

```env
TELEGRAM_BOT_TOKEN=123456:ABC-DEF1234ghIkl-zyx57W2v1u123ew11
TELEGRAM_BOT_USERNAME=ScentMarketBot
```

### Dependencies

- **New:** none (Telegram Bot API uses native `fetch`)
- **Existing:** `ioredis`, `bullmq`, `drizzle-orm`, `zod`, tRPC
- **Depends on:** Story 6.1 (notification infrastructure, template registry, worker), Story 1.4 (seller_profiles schema)
- **Depended on by:** none

### File Structure

```
src/server/lib/telegram.ts                   — Telegram Bot API client
src/server/services/telegram-connect.ts       — connection token management
src/app/api/webhooks/telegram/route.ts        — bot webhook handler
src/server/api/routers/telegram.ts            — tRPC procedures
src/app/(seller)/profile/page.tsx             — connect/disconnect UI (update)
src/server/services/templates.ts              — seller Telegram templates (addition)
```

---

## Dev Agent Record

### Implementation Notes

<!-- Agent fills during implementation -->

### Deviations from Plan

<!-- Document any changes from the original story -->

### Open Issues / Follow-ups

<!-- Track items discovered during implementation -->
