# SPEC.md — Surpixy product specification

Version 1.0 — December 2026. Target: a working store that can take real money.

---

## Scope of v1

**In:** public storefront, preference quiz, one-time checkout, subscription
checkout, customer account area, public value receipts, an admin area good
enough to run fulfillment, transactional email, shipping labels.

**Out:** gift subscriptions, referral program, reviews system, loyalty points,
international shipping, mobile app, blog. Build the schema so these don't
require a rewrite; build none of them now.

---

## Routes

### Marketing

| Route | Purpose |
|---|---|
| `/` | Home. Hero, how it works in three steps, the guarantee, box lines, social proof slot |
| `/how-it-works` | The flow explained: pick or take the quiz → we pack → value receipt in the box |
| `/guarantee` | The 85% promise in detail, with a real sample receipt |
| `/boxes` | Catalogue, filterable by line and tier |
| `/boxes/[slug]` | Box detail. Price, what to expect, tier comparison, buy once / subscribe toggle |
| `/faq` | Shipping times, returns, what's inside, how values are calculated |
| `/legal/terms`, `/legal/privacy`, `/legal/refunds` | Required before taking payment |

### Shop

| Route | Purpose |
|---|---|
| `/quiz` | The preference quiz. Multi-step, one question per screen, progress bar, resumable |
| `/quiz/result` | Recommended box + "this is what we learned about you" summary |
| `/cart` | Line items, quantity, promo field, subtotal. Persists in localStorage for guests |
| `/checkout` | Redirects to Stripe Checkout — we don't build a payment form |
| `/checkout/success` | Order confirmation. Polls for the webhook-created order |

### Account (auth required)

| Route | Purpose |
|---|---|
| `/account` | Overview: next shipment, recent orders |
| `/account/orders` | History |
| `/account/orders/[number]` | Detail, tracking, link to value receipt |
| `/account/subscription` | Status, next renewal, pause, cancel, change address, retake quiz |
| `/account/addresses` | CRUD |

### Public receipt

| Route | Purpose |
|---|---|
| `/receipt/[token]` | **No auth.** Itemized contents, retail values, total, what was paid, ratio |

### Admin (`is_admin` only)

| Route | Purpose |
|---|---|
| `/admin` | Today: orders to pack, low stock, guarantee violations |
| `/admin/orders` | List, filter by status, detail view |
| `/admin/packing` | **The most important screen.** See below |
| `/admin/products` | SKU CRUD, retail value, cost, tags, stock |
| `/admin/inventory` | Movement log, receive stock, adjustments |
| `/admin/boxes` | Box template CRUD, pricing, Stripe price sync |
| `/admin/shipping` | Buy labels, print, mark shipped |

---

## The preference quiz

Six to eight questions, one per screen. Should take under 90 seconds.

**Mechanic:** each answer option carries `tag_ids`. Completing the quiz
derives a weighted tag map stored in `quiz_responses.derived_tags`:

```json
{ "gaming": 3, "trading_cards": 2, "age_13_17": 1, "avoid_food": 1 }
```

That map is what the packing screen uses to suggest products, and what
`/quiz/result` uses to recommend a template.

**Question set for v1** (copy is tunable in the DB, structure is not):

1. Who's this for? → `self`, `gift_kid`, `gift_teen`, `gift_adult`
2. Age range → sets `age_*` tags
3. Pick what they're into (multi-select, 3 max) → the big interest tags
4. Anything to avoid? (multi) → `avoid_food`, `avoid_loud`, `avoid_fragile`, `avoid_makeup`
5. Favorite kind of surprise → `collectible`, `practical`, `silly`, `premium_single`
6. Budget → maps to tier
7. Email (to save the result) → optional, feeds `email_subscribers`

**Rules:**
- Guests can complete it. A `surpixy_quiz` cookie holds the `session_token`.
- Back button must work and preserve answers.
- Progress saves on every answer, not at the end — an abandoned quiz at
  question 5 is a lead.
- On sign-up or checkout, claim the response to the profile.
- Completing the quiz is *not* required to buy. Themed and collector boxes
  skip straight to the product page.

---

## The value receipt

This is the product. Treat it with more care than the checkout.

**Generated** when a box moves to `packed`. Snapshots everything.

**The page** (`/receipt/[token]`) shows:
- Surpixy mark and "Value receipt"
- Order number and pack date
- A table: item name, brand, quantity, retail value each, line total
- **Total retail value**, **you paid**, and the ratio as a headline number
- A short line explaining how values are determined
- A share button

**The page must NOT show:** customer name, email, shipping address, profile
id, or anything else identifying. It is built to be screenshotted and posted.

**A printed copy goes in the physical box** with a QR code to the same URL.
Generate as PDF server-side; the layout mirrors the web page.

**Honesty requirements:**
- `retail_cents_snapshot` is the common retail price, not a cherry-picked high.
- If the ratio falls under the guarantee, the box does not ship. Fix the
  contents, don't fudge the number.
- Never list an item that isn't physically in the box.

---

## The packing screen

`/admin/packing` is where the business actually runs. Design it for someone
standing at a table with a box in front of them.

**Layout:** queue on the left (from the `packing_queue` view), active box on
the right.

**For the active box, show:**
- Order number, box name, tier
- **Retail target**: `price × min_value_ratio`, in large type
- **Running total** as items are added, with a progress bar to the target
- The customer's `derived_tags` as readable chips ("gaming", "age 13–17", "no food")
- Suggested products, ranked by tag overlap, each with retail value, cost, and stock on hand
- A search box for adding anything else
- Added items list, each removable

**Behavior:**
- Adding an item inserts into `box_contents` with snapshots, which fires the
  trigger that recalculates `declared_retail_cents`.
- The progress bar turns green at the target and shows the ratio.
- **"Mark packed" is disabled until the ratio clears `min_value_ratio`.**
  Tooltip explains the shortfall in dollars.
- Marking packed: sets `packed_at`, inserts negative `inventory_movements`
  for every item, generates the `value_receipts` row, and queues the
  "your box is packed" email.
- Show margin as you pack (price − COGS) so the operator can see when a box
  is getting expensive.

---

## Checkout flow

**Guest one-time:** browse → add to cart → `/checkout` → Stripe → success.
No account required. This path must be short.

**Subscription:** requires sign-in. Prompt before redirecting to Stripe.

**Cart:** localStorage for guests, synced to the profile on sign-in. Keep the
cart model trivial — array of `{ boxTemplateId, quantity, mode }`.

Shipping is a flat Stripe shipping rate at launch. Free over a threshold
($75) — set it in Stripe, not in our code.

---

## Email (Resend)

| Trigger | Content |
|---|---|
| Order paid | Confirmation, order number, what happens next, expected ship window |
| Box packed | "Your box is packed" + value receipt link |
| Shipped | Tracking number and link |
| Delivered | Ask for a photo/unboxing, link to share the receipt |
| Subscription renewing in 3 days | Heads-up with pause/skip link |
| Payment failed | Fix-your-card link to the Stripe portal |
| Quiz abandoned (24h) | Only if an email was captured. One nudge, then stop. |

Every email: plain-text version, unsubscribe link for non-transactional,
the Surpixy mark, nothing louder than the brand voice allows.

---

## Acceptance criteria for v1 launch

A build is launch-ready when all of these are true:

1. A guest can complete the quiz, buy a box, and receive a confirmation email
   without creating an account.
2. A signed-in customer can start a monthly subscription and see it in
   `/account/subscription`.
3. A subscription renewal in Stripe test mode produces a new order row
   automatically.
4. An admin can pack a box, and the system refuses to mark it packed below
   the guarantee ratio.
5. The value receipt URL loads for an anonymous visitor and leaks no PII.
6. Inventory decrements correctly on pack and restores on refund.
7. A shipping label can be purchased and the tracking number reaches the
   customer by email.
8. Every page works at 375px wide.
9. Stripe webhooks are idempotent — replaying the same event twice creates
   one order.
10. Terms, privacy, and refund policy are live and linked from checkout.

---

## Build order

Do not build this in the order it's written above. Build it in the order that
gets to a working purchase fastest:

1. Schema + Supabase project + auth
2. Box templates seeded, catalogue and detail pages
3. Cart + one-time Stripe checkout + webhook + order creation
4. Order confirmation email
5. Admin products and packing screen
6. Value receipt generation and public page
7. Shipping labels
8. The quiz
9. Subscriptions
10. Account area
11. Marketing pages and polish

Steps 1–6 are a business that can take money and fulfill. Everything after
makes it better. If you run out of time or energy, stopping after 7 is a real
store; stopping after 3 is not.
