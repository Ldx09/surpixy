# STRIPE.md — Payments and subscriptions

Surpixy sells the same box two ways: once, or on a recurring schedule. Stripe
handles both, but they are different APIs with different failure modes. This
document is the contract.

**Golden rule: Stripe is the source of truth for money. Our database is a
mirror.** When they disagree, Stripe wins and we reconcile.

---

## Product and price setup in Stripe

One Stripe **Product** per `box_templates` row. Up to three **Prices** on it:

| Price | Type | Maps to column |
|---|---|---|
| One-time | `one_time` | `stripe_price_one_time` |
| Monthly | `recurring`, `interval=month` | `stripe_price_monthly` |
| Quarterly | `recurring`, `interval=month`, `interval_count=3` | `stripe_price_quarterly` |

Only templates with `is_subscribable = true` get the recurring prices.

Create these with a seed script (`scripts/sync-stripe-prices.ts`), not by hand
in the dashboard, so test and live stay in sync. The script is idempotent:
look up by `metadata.box_template_id`, create if missing, never mutate an
existing price (Stripe prices are immutable — create a new one and archive
the old).

### Required metadata on every Price

```
box_template_id: <uuid>
tier: mini | classic | premium
line: personalized | themed | collector
```

Webhook handlers read this metadata instead of doing a reverse lookup.

---

## Settings to turn on

- **Stripe Tax** — enabled, with Surpixy's origin address registered. Sales tax
  for a physical-goods seller crossing state thresholds is otherwise a problem
  you will discover late and expensively.
- **Customer Portal** — configured to allow: update payment method, update
  shipping address, cancel subscription, pause subscription. Do *not* allow
  plan switching through the portal; that path should go through our own UI so
  the quiz response travels with it.
- **Shipping address collection** — on, US only at launch.
- **Phone number collection** — on. Carriers need it for some services.
- **Automatic receipts** — off. We send our own via Resend so the value receipt
  link is in the same email.

---

## Flow 1 — One-time purchase

```
Customer                  Our server                   Stripe
   |                          |                           |
   |-- POST /api/checkout --->|                           |
   |   { items, quizToken }   |                           |
   |                          |-- create Checkout Session->|
   |                          |   mode: 'payment'          |
   |                          |<-- session.url ------------|
   |<-- 303 redirect ---------|                           |
   |----------------------- hosted checkout -------------->|
   |                          |                           |
   |                          |<== checkout.session.completed
   |                          |    (webhook)              |
   |                          |-- create order + boxes    |
   |<-- /checkout/success ----|                           |
```

### Creating the session

```ts
stripe.checkout.sessions.create({
  mode: 'payment',
  line_items: items.map(i => ({ price: i.stripePriceId, quantity: i.quantity })),
  customer_email: email,                 // or customer: stripeCustomerId
  automatic_tax: { enabled: true },
  shipping_address_collection: { allowed_countries: ['US'] },
  phone_number_collection: { enabled: true },
  shipping_options: [{ shipping_rate: SHIPPING_RATE_ID }],
  allow_promotion_codes: true,
  client_reference_id: quizResponseId ?? undefined,
  metadata: {
    quiz_response_id: quizResponseId ?? '',
    source: 'web',
  },
  success_url: `${SITE}/checkout/success?session_id={CHECKOUT_SESSION_ID}`,
  cancel_url: `${SITE}/cart`,
})
```

**Do not create the `orders` row here.** A created session is not a payment.
The order is created by the webhook. The success page looks the order up by
`stripe_checkout_session_id` and shows a gentle "finalizing your order" state
if the webhook hasn't landed yet — it usually arrives within a second, but
the page must not break if it hasn't.

---

## Flow 2 — Subscription

Same shape, `mode: 'subscription'`:

```ts
stripe.checkout.sessions.create({
  mode: 'subscription',
  line_items: [{ price: recurringPriceId, quantity: 1 }],
  customer: stripeCustomerId,            // create the Customer first
  automatic_tax: { enabled: true },
  shipping_address_collection: { allowed_countries: ['US'] },
  subscription_data: {
    metadata: {
      box_template_id: templateId,
      quiz_response_id: quizResponseId ?? '',
    },
  },
  success_url: `${SITE}/checkout/success?session_id={CHECKOUT_SESSION_ID}`,
  cancel_url: `${SITE}/boxes/${slug}`,
})
```

Subscriptions require a real account — a logged-in profile with a
`stripe_customer_id`. Guest subscription checkout is not supported; prompt for
sign-in first. (Guest *one-time* checkout is fully supported and important.)

### Renewals

Every renewal fires `invoice.paid`. That handler creates **a new `orders`
row** with `subscription_id` set, plus its `order_items` and `boxes`. The
subscriber's stored `quiz_response_id` is copied onto the order so packing
knows their preferences.

This is the part most people get wrong: a subscription is not a parallel
universe. It is an order generator.

---

## Webhook endpoint

`POST /api/webhooks/stripe` — Node runtime, **not** Edge (signature
verification needs the raw body).

```ts
export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

export async function POST(req: Request) {
  const body = await req.text()                 // raw, not req.json()
  const sig  = req.headers.get('stripe-signature')!

  let event: Stripe.Event
  try {
    event = stripe.webhooks.constructEvent(body, sig, process.env.STRIPE_WEBHOOK_SECRET!)
  } catch {
    return new Response('bad signature', { status: 400 })
  }

  // Idempotency gate — insert FIRST.
  const { error } = await admin
    .from('stripe_events')
    .insert({ id: event.id, type: event.type, payload: event as any })

  if (error?.code === '23505') return new Response('ok', { status: 200 })  // duplicate
  if (error) return new Response('db error', { status: 500 })              // let Stripe retry

  try {
    await handle(event)
    await admin.from('stripe_events')
      .update({ processed_at: new Date().toISOString() }).eq('id', event.id)
  } catch (e) {
    await admin.from('stripe_events')
      .update({ error: String(e) }).eq('id', event.id)
    return new Response('handler failed', { status: 500 })   // Stripe retries
  }

  return new Response('ok', { status: 200 })
}
```

### Events to handle

| Event | Action |
|---|---|
| `checkout.session.completed` | Create order + items + boxes. One-time: mark `paid`. Subscription: create/update the `subscriptions` row; the first order comes from `invoice.paid`. |
| `invoice.paid` | Subscription renewal → create the next order, increment `cycles_completed`, roll `current_period_*`. |
| `invoice.payment_failed` | Set subscription `past_due`. Email the customer. Do not create an order. |
| `customer.subscription.updated` | Sync `status`, `cancel_at_period_end`, period dates, `paused_until`. |
| `customer.subscription.deleted` | Set `cancelled`. Do not delete the row — history matters. |
| `charge.refunded` | Set order `refunded`. If the box hasn't shipped, release its inventory back via `inventory_movements`. |
| `payment_intent.payment_failed` | Log only. The session simply never completes. |

Ignore everything else explicitly — log the type and return 200. Do not throw
on unknown events; Stripe adds new ones.

---

## Creating an order from a session (the critical path)

Run inside a single Postgres transaction via an RPC function. A half-created
order with no boxes is worse than a failed webhook Stripe will retry.

1. Expand `line_items` on the session (`stripe.checkout.sessions.listLineItems`).
2. Upsert the address into `addresses`.
3. Insert `orders` — amounts straight from Stripe (`amount_subtotal`,
   `total_details.amount_tax`, `amount_shipping`, `amount_discount`,
   `amount_total`). Never recompute totals ourselves.
4. Insert one `order_items` per line item, snapshotting name and tier.
5. Insert one `boxes` row **per unit** — quantity 3 means three physical boxes,
   three value receipts, three things to pack.
6. Set order `status = 'paid'`, `paid_at = now()`.
7. Queue the confirmation email.

Step 5 is the one people skip and then discover at the packing table.

---

## Amounts

Stripe reports in the smallest currency unit. So do we. Copy, never convert:

```
orders.subtotal_cents  = session.amount_subtotal
orders.tax_cents       = session.total_details.amount_tax
orders.shipping_cents  = session.total_details.amount_shipping
orders.discount_cents  = session.total_details.amount_discount
orders.total_cents     = session.amount_total
```

If our computed cart total disagrees with `amount_total`, log it to Sentry as
a warning and store Stripe's number. A mismatch means a bug on our side, but
the customer paid what Stripe says they paid.

---

## Discounts

Use Stripe Coupons and Promotion Codes with `allow_promotion_codes: true`
rather than our own discount engine at checkout. The `discount_codes` table
exists for codes we surface in our own UI (a banner, an email) — it mirrors
Stripe, it does not replace it. Two discount systems that can disagree is a
bug factory.

---

## Local development

```bash
stripe login
stripe listen --forward-to localhost:3000/api/webhooks/stripe
# copy the printed whsec_... into STRIPE_WEBHOOK_SECRET
```

Trigger flows:
```bash
stripe trigger checkout.session.completed
stripe trigger invoice.paid
stripe trigger invoice.payment_failed
```

Test cards: `4242 4242 4242 4242` succeeds. `4000 0000 0000 9995` declines.
`4000 0025 0000 3155` requires 3D Secure. Test all three before shipping
checkout.

**Never put a live key in `.env.local`.** Test mode only in development.

---

## Launch checklist for payments

- [ ] Stripe account activated with the Wyoming LLC's details and EIN
- [ ] Business bank account connected for payouts
- [ ] Stripe Tax enabled and origin address registered
- [ ] Prices synced via script in both test and live
- [ ] Live webhook endpoint registered, secret in Vercel env
- [ ] Customer Portal configured
- [ ] Statement descriptor set to `SURPIXY` (customers charge back what they don't recognize)
- [ ] Radar default fraud rules reviewed
- [ ] Refund policy page live and linked from checkout
- [ ] One real end-to-end test purchase on live keys, then refunded
