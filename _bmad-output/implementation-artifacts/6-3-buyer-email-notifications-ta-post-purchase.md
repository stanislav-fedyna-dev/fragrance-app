# Story 6.3: Buyer Email Notifications та Post-Purchase

Status: ready-for-dev

## Story

As a **buyer**,
I want to receive email notifications about my order status (confirmed, shipped, delivered) and a post-purchase review request,
so that I stay informed about my fragrance purchase and can provide feedback on the seller experience.

## Acceptance Criteria

1. **Order Confirmed Email** — Event `order.confirmed` → email `order-confirmed.tsx` sent to buyer: subject "Замовлення #{id} підтверджено", body: "Замовлення #{id} підтверджено! Продавець готує відправку." Includes order summary (product, quantity, amount in UAH) and seller name.

2. **Order Shipped Email** — Event `order.shipped` → email `order-shipped.tsx` sent to buyer: subject "📦 Замовлення #{id} відправлено", body: "📦 Замовлення #{id} відправлено! ТТН: {tracking_number}" with inline link to Nova Poshta tracking page (`https://novaposhta.ua/tracking/?cargo_number={tracking_number}`). Includes estimated delivery info.

3. **Order Delivered Email** — Event `order.delivered` → email `order-delivered.tsx` sent to buyer: subject "Замовлення #{id} чекає у НП", body: "Замовлення #{id} чекає у НП №{department}. Заберіть протягом 5 днів." Includes department full address.

4. **Review Request Email** — 2 days after order completion → BullMQ delayed job → email `review-request.tsx` sent to buyer: subject "Як вам покупка?", body: "Як вам покупка? Залиште відгук про продавця {seller_name}" with direct link to review form (`/orders/{orderId}/review`). Job scheduled by `order.completed` event handler.

5. **Shared Email Layout** — All emails use `emails/components/EmailLayout.tsx` with consistent Sage Modern branding: logo, sage green accent (#6B8F71), clean typography, footer with "ScentMarket — Маркетплейс парфумерії" and unsubscribe placeholder.

6. **Shared Email Button** — Reusable `emails/components/EmailButton.tsx` component with sage green background, white text, rounded corners, consistent padding. Used for CTAs in all emails.

7. **Post-Purchase Proactive Status** — 1 hour after order creation without any status update → proactive in-app notification/status message: "Продавець отримав ваше замовлення". Implemented as BullMQ delayed job that checks if order still in `pending_confirmation` status.

8. **Email Templates Location** — All React Email templates stored in `emails/` folder at project root. Component structure: `emails/order-confirmed.tsx`, `emails/order-shipped.tsx`, `emails/order-delivered.tsx`, `emails/review-request.tsx`, `emails/components/EmailLayout.tsx`, `emails/components/EmailButton.tsx`.

## Tasks / Subtasks

- [ ] **Task 1: Shared Email Components** (AC: #5, #6, #8)
  - [ ] Create `emails/components/EmailLayout.tsx`:

    ```typescript
    import {
      Html, Head, Body, Container, Section, Img, Text, Hr,
    } from '@react-email/components';

    interface EmailLayoutProps {
      previewText: string;
      children: React.ReactNode;
    }

    export function EmailLayout({ previewText, children }: EmailLayoutProps) {
      return (
        <Html lang="uk">
          <Head />
          <Body style={bodyStyle}>
            <Container style={containerStyle}>
              {/* Header with logo */}
              <Section style={headerStyle}>
                <Img
                  src={`${process.env.NEXT_PUBLIC_APP_URL}/logo.png`}
                  width={140}
                  height={40}
                  alt="ScentMarket"
                />
              </Section>

              {/* Content */}
              <Section style={contentStyle}>
                {children}
              </Section>

              {/* Footer */}
              <Hr style={hrStyle} />
              <Section style={footerStyle}>
                <Text style={footerTextStyle}>
                  ScentMarket — Маркетплейс парфумерії
                </Text>
                <Text style={footerMutedStyle}>
                  Ви отримали цей лист, тому що зробили замовлення на ScentMarket.
                </Text>
              </Section>
            </Container>
          </Body>
        </Html>
      );
    }

    const bodyStyle = {
      backgroundColor: '#f6f9f6',
      fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
    };

    const containerStyle = {
      maxWidth: '560px',
      margin: '0 auto',
      padding: '20px 0',
    };

    const headerStyle = {
      textAlign: 'center' as const,
      padding: '24px 0',
    };

    const contentStyle = {
      backgroundColor: '#ffffff',
      borderRadius: '8px',
      padding: '32px 24px',
    };

    const hrStyle = {
      borderColor: '#e5e7eb',
      margin: '24px 0',
    };

    const footerStyle = {
      textAlign: 'center' as const,
      padding: '0 24px',
    };

    const footerTextStyle = {
      fontSize: '14px',
      color: '#6B8F71',
      fontWeight: '600' as const,
    };

    const footerMutedStyle = {
      fontSize: '12px',
      color: '#9ca3af',
    };
    ```

  - [ ] Create `emails/components/EmailButton.tsx`:

    ```typescript
    import { Button } from '@react-email/components';

    interface EmailButtonProps {
      href: string;
      children: React.ReactNode;
    }

    export function EmailButton({ href, children }: EmailButtonProps) {
      return (
        <Button
          href={href}
          style={{
            backgroundColor: '#6B8F71',
            color: '#ffffff',
            fontSize: '14px',
            fontWeight: '600',
            padding: '12px 24px',
            borderRadius: '6px',
            textDecoration: 'none',
            display: 'inline-block',
            textAlign: 'center' as const,
          }}
        >
          {children}
        </Button>
      );
    }
    ```

- [ ] **Task 2: Order Confirmed Email Template** (AC: #1, #8)
  - [ ] Create `emails/order-confirmed.tsx`:

    ```typescript
    import { Text, Section } from '@react-email/components';
    import { EmailLayout } from './components/EmailLayout';
    import { EmailButton } from './components/EmailButton';

    interface OrderConfirmedEmailProps {
      orderId: string;
      productName: string;
      quantity: number;
      amount: number; // kopiykas
      sellerName: string;
    }

    export default function OrderConfirmedEmail({
      orderId, productName, quantity, amount, sellerName,
    }: OrderConfirmedEmailProps) {
      const amountUAH = (amount / 100).toFixed(2);

      return (
        <EmailLayout previewText={`Замовлення #${orderId} підтверджено`}>
          <Text style={headingStyle}>
            Замовлення #{orderId} підтверджено!
          </Text>
          <Text style={textStyle}>
            Продавець <strong>{sellerName}</strong> підтвердив ваше замовлення та готує відправку.
          </Text>

          <Section style={orderBoxStyle}>
            <Text style={orderItemStyle}>{productName} × {quantity}</Text>
            <Text style={orderTotalStyle}>{amountUAH} ₴</Text>
          </Section>

          <Section style={ctaStyle}>
            <EmailButton href={`${process.env.NEXT_PUBLIC_APP_URL}/orders/${orderId}`}>
              Переглянути замовлення
            </EmailButton>
          </Section>
        </EmailLayout>
      );
    }
    ```

  - [ ] Register in template registry with `templateKey: 'order-confirmed-buyer'`

- [ ] **Task 3: Order Shipped Email Template** (AC: #2, #8)
  - [ ] Create `emails/order-shipped.tsx`:

    ```typescript
    import { Text, Section, Link } from '@react-email/components';
    import { EmailLayout } from './components/EmailLayout';
    import { EmailButton } from './components/EmailButton';

    interface OrderShippedEmailProps {
      orderId: string;
      trackingNumber: string;
      productName: string;
    }

    export default function OrderShippedEmail({
      orderId, trackingNumber, productName,
    }: OrderShippedEmailProps) {
      const trackingUrl = `https://novaposhta.ua/tracking/?cargo_number=${trackingNumber}`;

      return (
        <EmailLayout previewText={`📦 Замовлення #${orderId} відправлено`}>
          <Text style={headingStyle}>
            📦 Замовлення #{orderId} відправлено!
          </Text>
          <Text style={textStyle}>
            Ваше замовлення <strong>{productName}</strong> відправлено Новою Поштою.
          </Text>

          <Section style={ttnBoxStyle}>
            <Text style={ttnLabelStyle}>Номер ТТН</Text>
            <Text style={ttnValueStyle}>{trackingNumber}</Text>
            <Link href={trackingUrl} style={trackingLinkStyle}>
              Відстежити на сайті Нової Пошти →
            </Link>
          </Section>

          <Section style={ctaStyle}>
            <EmailButton href={`${process.env.NEXT_PUBLIC_APP_URL}/orders/${orderId}`}>
              Переглянути замовлення
            </EmailButton>
          </Section>
        </EmailLayout>
      );
    }
    ```

  - [ ] Register in template registry with `templateKey: 'order-shipped-buyer'`

- [ ] **Task 4: Order Delivered Email Template** (AC: #3, #8)
  - [ ] Create `emails/order-delivered.tsx`:

    ```typescript
    import { Text, Section } from '@react-email/components';
    import { EmailLayout } from './components/EmailLayout';
    import { EmailButton } from './components/EmailButton';

    interface OrderDeliveredEmailProps {
      orderId: string;
      npDepartment: string;
      npAddress: string;
    }

    export default function OrderDeliveredEmail({
      orderId, npDepartment, npAddress,
    }: OrderDeliveredEmailProps) {
      return (
        <EmailLayout previewText={`Замовлення #${orderId} чекає у Новій Пошті`}>
          <Text style={headingStyle}>
            Замовлення #{orderId} чекає на вас!
          </Text>
          <Text style={textStyle}>
            Ваше замовлення доставлено та чекає у відділенні Нової Пошти.
          </Text>

          <Section style={departmentBoxStyle}>
            <Text style={departmentLabelStyle}>Відділення</Text>
            <Text style={departmentValueStyle}>НП №{npDepartment}</Text>
            <Text style={departmentAddressStyle}>{npAddress}</Text>
          </Section>

          <Text style={warningStyle}>
            ⏳ Заберіть протягом 5 днів, інакше посилку буде повернено відправнику.
          </Text>

          <Section style={ctaStyle}>
            <EmailButton href={`${process.env.NEXT_PUBLIC_APP_URL}/orders/${orderId}`}>
              Переглянути замовлення
            </EmailButton>
          </Section>
        </EmailLayout>
      );
    }
    ```

  - [ ] Register in template registry with `templateKey: 'order-delivered-buyer'`

- [ ] **Task 5: Review Request Email Template** (AC: #4, #8)
  - [ ] Create `emails/review-request.tsx`:

    ```typescript
    import { Text, Section } from '@react-email/components';
    import { EmailLayout } from './components/EmailLayout';
    import { EmailButton } from './components/EmailButton';

    interface ReviewRequestEmailProps {
      orderId: string;
      sellerName: string;
      productName: string;
    }

    export default function ReviewRequestEmail({
      orderId, sellerName, productName,
    }: ReviewRequestEmailProps) {
      return (
        <EmailLayout previewText="Як вам покупка? Залиште відгук">
          <Text style={headingStyle}>
            Як вам покупка?
          </Text>
          <Text style={textStyle}>
            Ви нещодавно придбали <strong>{productName}</strong> у продавця{' '}
            <strong>{sellerName}</strong>. Розкажіть про свій досвід — це допоможе
            іншим покупцям.
          </Text>

          <Section style={ctaStyle}>
            <EmailButton href={`${process.env.NEXT_PUBLIC_APP_URL}/orders/${orderId}/review`}>
              Залишити відгук
            </EmailButton>
          </Section>

          <Text style={mutedStyle}>
            Відгук займе лише хвилину. Дякуємо за вашу допомогу! 🙏
          </Text>
        </EmailLayout>
      );
    }
    ```

  - [ ] Register in template registry with `templateKey: 'review-request'`

- [ ] **Task 6: Register Email Templates in Registry** (AC: #1, #2, #3, #4)
  - [ ] Update `src/server/services/templates.ts` to add email renderers:

    ```typescript
    import OrderConfirmedEmail from "~/../emails/order-confirmed";
    import OrderShippedEmail from "~/../emails/order-shipped";
    import OrderDeliveredEmail from "~/../emails/order-delivered";
    import ReviewRequestEmail from "~/../emails/review-request";

    registerTemplate("order-confirmed-buyer", {
      email: (data) =>
        OrderConfirmedEmail({
          orderId: data.orderId as string,
          productName: data.productName as string,
          quantity: data.quantity as number,
          amount: data.amount as number,
          sellerName: data.sellerName as string,
        }),
    });

    registerTemplate("order-shipped-buyer", {
      email: (data) =>
        OrderShippedEmail({
          orderId: data.orderId as string,
          trackingNumber: data.trackingNumber as string,
          productName: data.productName as string,
        }),
    });

    registerTemplate("order-delivered-buyer", {
      email: (data) =>
        OrderDeliveredEmail({
          orderId: data.orderId as string,
          npDepartment: data.npDepartment as string,
          npAddress: data.npAddress as string,
        }),
    });

    registerTemplate("review-request", {
      email: (data) =>
        ReviewRequestEmail({
          orderId: data.orderId as string,
          sellerName: data.sellerName as string,
          productName: data.productName as string,
        }),
    });
    ```

- [ ] **Task 7: Review Request Delayed Job** (AC: #4)
  - [ ] In event handler for `order.completed`:
    ```typescript
    eventBus.on("order.completed", async (data) => {
      // Schedule review request email 2 days after completion
      await notificationsQueue.add(
        "send-review-request",
        {
          recipientId: data.buyerId,
          orderId: data.orderId,
          sellerId: data.sellerId,
          sellerName: data.sellerName,
        },
        {
          delay: 2 * 24 * 60 * 60 * 1000, // 2 days
          jobId: `review-request-${data.orderId}`,
          removeOnComplete: true,
        }
      );
    });
    ```
  - [ ] Add worker handler for `send-review-request` job in `notification.worker.ts`:

    ```typescript
    if (job.name === "send-review-request") {
      const { recipientId, orderId, sellerId, sellerName } = job.data;

      // Check if review already exists (buyer might have reviewed early)
      const existingReview = await db.query.reviews.findFirst({
        where: eq(reviews.orderId, orderId),
      });
      if (existingReview) return; // Skip, already reviewed

      // Fetch order details for email
      const order = await db.query.orders.findFirst({
        where: eq(orders.id, orderId),
      });
      if (!order || order.status !== "completed") return;

      await sendNotification({
        recipientId,
        channel: "email",
        templateKey: "review-request",
        data: { orderId, sellerName, productName: order.productName },
      });
    }
    ```

- [ ] **Task 8: Proactive Status After 1 Hour** (AC: #7)
  - [ ] In event handler for `order.created`:

    ```typescript
    eventBus.on("order.created", async (data) => {
      // ... existing seller notification logic ...

      // Schedule proactive buyer status update (1 hour)
      await notificationsQueue.add(
        "proactive-order-status",
        { orderId: data.orderId, buyerId: data.buyerId },
        {
          delay: 60 * 60 * 1000, // 1 hour
          jobId: `proactive-status-${data.orderId}`,
          removeOnComplete: true,
        }
      );
    });
    ```

  - [ ] Worker handler for `proactive-order-status`:

    ```typescript
    if (job.name === "proactive-order-status") {
      const { orderId, buyerId } = job.data;

      // Check if order is still pending_confirmation (no updates yet)
      const order = await db.query.orders.findFirst({
        where: eq(orders.id, orderId),
      });

      if (order?.status === "pending_confirmation") {
        // Create in-app notification / order event
        await db.insert(orderEvents).values({
          orderId,
          type: "proactive_status",
          data: { message: "Продавець отримав ваше замовлення" },
        });
        // This event renders in the buyer's order timeline (Story 5.1)
      }
      // If status changed, do nothing — seller already acted
    }
    ```

- [ ] **Task 9: Email Subject Lines in Event Handlers** (AC: #1, #2, #3, #4)
  - [ ] Update event handlers in `src/server/events/handlers.ts` to include subject in data:

    ```typescript
    eventBus.on("order.confirmed", async (data) => {
      await sendNotification({
        recipientId: data.buyerId,
        channel: "email",
        templateKey: "order-confirmed-buyer",
        data: {
          ...data,
          subject: `Замовлення #${data.orderId} підтверджено`,
        },
      });
    });

    eventBus.on("order.shipped", async (data) => {
      await sendNotification({
        recipientId: data.buyerId,
        channel: "email",
        templateKey: "order-shipped-buyer",
        data: {
          ...data,
          subject: `📦 Замовлення #${data.orderId} відправлено`,
        },
      });
    });

    eventBus.on("order.delivered", async (data) => {
      await sendNotification({
        recipientId: data.buyerId,
        channel: "email",
        templateKey: "order-delivered-buyer",
        data: {
          ...data,
          subject: `Замовлення #${data.orderId} чекає у НП`,
        },
      });
    });
    ```

- [ ] **Task 10: Verification** (AC: all)
  - [ ] `order.confirmed` → buyer receives order-confirmed email with correct subject and content
  - [ ] `order.shipped` → buyer receives order-shipped email with TTN and tracking link
  - [ ] `order.delivered` → buyer receives order-delivered email with НП department info
  - [ ] 2 days after `order.completed` → buyer receives review-request email
  - [ ] Review request skipped if buyer already reviewed
  - [ ] 1 hour after `order.created` without update → proactive status event created
  - [ ] Proactive status skipped if order already confirmed/shipped
  - [ ] All emails render with EmailLayout (sage branding, logo, footer)
  - [ ] All CTAs use EmailButton component
  - [ ] Email preview in React Email dev server renders correctly
  - [ ] `pnpm build` passes
  - [ ] `pnpm lint` passes

## Dev Notes

### React Email Development

React Email supports a dev server for previewing templates:

```bash
# Install dev dependencies (if not already)
pnpm add -D react-email

# Preview emails locally
pnpm email dev
# Opens http://localhost:3000 with all templates from emails/ folder
```

### Email Template Styles

React Email uses inline styles (no Tailwind in emails). All styles must be declared as JavaScript objects:

```typescript
// CORRECT — inline style objects
const headingStyle = {
  fontSize: '20px',
  fontWeight: '600' as const,
  color: '#1a1a1a',
  margin: '0 0 16px',
};

// WRONG — Tailwind classes don't work in email
<Text className="text-xl font-semibold">...</Text>
```

### Sage Modern Branding Colors

```typescript
const BRAND = {
  sage: "#6B8F71", // primary accent
  sageLight: "#f6f9f6", // background
  sageDark: "#4a6b4f", // hover
  text: "#1a1a1a", // headings
  muted: "#6b7280", // secondary text
  warning: "#d97706", // warning accent
  border: "#e5e7eb", // dividers
};
```

### Nova Poshta Tracking Link

```typescript
// Inline tracking link in shipped email
const trackingUrl = `https://novaposhta.ua/tracking/?cargo_number=${trackingNumber}`;

// This is a public URL, no authentication required
// Works for both sender and recipient
```

### Delayed Job Pattern for Review Request

```
order.completed event
  │
  ├─ handlers.ts: schedule BullMQ delayed job (2 days)
  │    jobId: review-request-{orderId}
  │
  └─ [2 days later]
       │
       ▼
     notification.worker.ts
       │
       ├─ Check: review already exists? → skip
       ├─ Check: order still completed? → skip if cancelled
       └─ Send review-request email via notification service
```

### Proactive Status Pattern

```
order.created event
  │
  ├─ handlers.ts: schedule BullMQ delayed job (1 hour)
  │    jobId: proactive-status-{orderId}
  │
  └─ [1 hour later]
       │
       ▼
     notification.worker.ts
       │
       ├─ Check: order still pending_confirmation? → create order_event
       └─ Order already confirmed/shipped? → skip (seller already acted)
```

### Email Template File Convention

```
emails/                                — project root level
├── components/
│   ├── EmailLayout.tsx               — shared layout wrapper
│   └── EmailButton.tsx               — shared CTA button
├── order-confirmed.tsx               — order confirmed template
├── order-shipped.tsx                 — order shipped template
├── order-delivered.tsx               — order delivered template
└── review-request.tsx                — post-purchase review request
```

### Anti-Patterns to Avoid

1. **Never use Tailwind classes in email templates** — Email clients don't support CSS classes. Use inline styles only.
2. **Never hardcode APP_URL in templates** — Always use `process.env.NEXT_PUBLIC_APP_URL` for links.
3. **Never send review request if buyer already reviewed** — Check `reviews` table before sending.
4. **Never send proactive status if order already progressed** — Check current status before creating event.
5. **Never use complex HTML in emails** — Stick to tables, inline styles, and basic HTML. No flexbox, grid, or CSS variables.
6. **Never skip the EmailLayout wrapper** — All emails must use it for consistent branding.
7. **Never display monetary values in kopiykas to users** — Always convert: `(kopiykas / 100).toFixed(2)`.
8. **Never schedule delayed jobs without a jobId** — jobId enables cancellation if the triggering condition changes.

### Dependencies

- **New:** `react-email` (devDependency for preview), `@react-email/components`
- **Existing:** `resend`, `bullmq`, `drizzle-orm`
- **Depends on:** Story 6.1 (notification infrastructure, template registry, Resend client), Story 5.1 (order timeline for proactive status)
- **Depended on by:** Story 7.1 (review form linked from review-request email)

### File Structure

```
emails/components/EmailLayout.tsx           — shared email layout
emails/components/EmailButton.tsx           — shared CTA button
emails/order-confirmed.tsx                  — confirmed email template
emails/order-shipped.tsx                    — shipped email template
emails/order-delivered.tsx                  — delivered email template
emails/review-request.tsx                   — review request email template
src/server/services/templates.ts            — email template registrations (addition)
src/server/events/handlers.ts               — event handlers with subjects (update)
src/server/jobs/notification.worker.ts      — delayed job handlers (addition)
```

---

## Dev Agent Record

### Implementation Notes

<!-- Agent fills during implementation -->

### Deviations from Plan

<!-- Document any changes from the original story -->

### Open Issues / Follow-ups

<!-- Track items discovered during implementation -->
