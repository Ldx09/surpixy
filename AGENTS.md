# AGENTS.md — Surpixy

Standing context for any coding agent working in this repo. Read this before
touching code. If something here conflicts with a prompt, say so rather than
guessing.

---

## What this is

Surpixy is a mystery box e-commerce business. Customers buy a box — either
once or on a subscription — and receive physical products worth noticeably
more at retail than they paid. Every box ships with a **value receipt** that
itemizes what's inside and what each item retails for.

The company is **Surpixy LLC**, a Wyoming LLC, shipping from California.
Single operator. Pre-revenue as of December 2026. This is a real business,
not a demo.

**Orders open February 1, 2027**, in time for Valentine's Day. One-time
boxes only at launch. Subscriptions come in phase 6 (Feb 2 to Mar 1): the
schema and `docs/STRIPE.md` already cover them, but don't build
subscription UI before then unless asked.

### Three product lines

| Line | What it is | How contents are chosen |
|---|---|---|
| `personalized` | Built around a customer preference quiz | Quiz tags → product matching |
| `themed` | Pre-packed, ready to ship | Fixed curation per template |
| `collector` | Niche (gaming, TCG, foam blasters) | Fixed curation per template |

### Three tiers

`mini`, `classic`, `premium` — differ in price and item count, not in the
guarantee.

---

## The one rule that cannot break

**Every box must contain at least `min_value_ratio` of its price in genuine
retail value.** Default is 0.85 — an $59 box carries at least ~$50 of retail
product. The value receipt proves it.

This has three implications for code:

1. **Retail values are snapshotted at pack time**, never read live. A product's
   price changing next month must not alter a receipt already sent. See
   `box_contents.retail_cents_snapshot` in `docs/SCHEMA.sql`.
2. **A box cannot be marked `shipped` if `value_ratio < min_value_ratio`.**
   Enforce this in the pack flow. The `guarantee_violations` view exists to
   surface breaches.
3. **Retail values must be defensible.** The MSRP or the common retail price —
   not the highest number findable online. If you build tooling that suggests
   values, bias it low.

---

## Stack

| Layer | Choice | Notes |
|---|---|---|
| Framework | Next.js 15, App Router, TypeScript strict | Server Components by default |
| Styling | Tailwind CSS + shadcn/ui | Tokens in `docs/BRAND.md`, pages in `docs/DESIGN.md` |
| Scroll | Lenis + the Scrolltide AI Studio NAÏADE pattern | Marketing pages only |
| Database | Supabase Postgres | Schema in `docs/SCHEMA.sql` |
| Auth | Supabase Auth (email magic link + Google) | |
| Payments | Stripe Checkout + Billing + Tax | Spec in `docs/STRIPE.md` |
| Email | Resend | Transactional only at launch |
| Shipping | Shippo API | Label purchase + tracking webhooks |
| Hosting | Vercel | |
| Analytics | PostHog | Funnel: view → quiz → checkout → paid |
| Errors | Sentry | |

### Do not add

No Redux, no tRPC, no ORM layer on top of Supabase, no component library
beyond shadcn/ui, no CSS-in-JS, no animation library beyond Lenis and
what the Scrolltide pattern needs. If you think the project needs one of these,
raise it rather than installing it.

---

## Architecture rules

**Server Components by default.** Add `"use client"` only for interactivity
that genuinely needs it — the quiz stepper, the cart drawer, form inputs.
Data fetching happens on the server.

**Two Supabase clients, never mixed up.**
- Browser/RSC client uses the anon key and is subject to Row Level Security.
- Server-only client uses the service role key and bypasses RLS.

The service role key must never reach a client bundle. It belongs only in
route handlers, server actions, and webhook endpoints. If you find yourself
importing it into a `"use client"` file, the design is wrong.

**Money is integer cents. Everywhere.** No floats, no `Number.toFixed` math,
no currency strings in the database. Format at the render boundary only.

**Mutations go through server actions or route handlers**, never direct
client-side writes to tables that matter (orders, boxes, inventory).

**Inventory is only ever adjusted by inserting into `inventory_movements`.**
Never `UPDATE products SET quantity_on_hand`. A trigger handles the rollup
and the movements table is the audit trail.

---

## Repo layout

```
app/
  (marketing)/              # public pages
    page.tsx                # home
    how-it-works/
    guarantee/
    boxes/
      page.tsx              # catalogue
      [slug]/page.tsx       # box detail
  (shop)/
    quiz/                   # preference quiz
    cart/
    checkout/
      success/
  (account)/
    account/
      orders/
      subscription/
      addresses/
  receipt/
    [token]/page.tsx        # PUBLIC value receipt — no auth
  admin/                    # is_admin gated
    products/
    packing/
    orders/
    inventory/
  api/
    webhooks/
      stripe/route.ts
      shippo/route.ts
components/
  ui/                       # shadcn primitives
  marketing/
  shop/
  admin/
lib/
  supabase/{client,server,admin}.ts
  stripe/
  money.ts                  # cents formatting — single source
  quiz/scoring.ts           # tag derivation
  packing/suggest.ts        # product suggestions for a box
docs/
  SPEC.md  SCHEMA.sql  STRIPE.md  BRAND.md  DESIGN.md
  tasks/                    # one brief per task, written by Claude
```

---

## Conventions

- Files and folders: `kebab-case`. Components: `PascalCase`. Everything else: `camelCase`.
- Database identifiers: `snake_case`, tables plural, enums singular.
- Zod schema for every form and every API boundary. Infer types from the schema.
- No `any`. No `@ts-ignore` without a comment explaining why.
- No `console.log` left in committed code — use the Sentry logger.
- Dates are `timestamptz`, always UTC in the DB, formatted in the user's locale at render.

### Environment variables

```
NEXT_PUBLIC_SUPABASE_URL
NEXT_PUBLIC_SUPABASE_ANON_KEY
SUPABASE_SERVICE_ROLE_KEY        # server only — never NEXT_PUBLIC_
STRIPE_SECRET_KEY
STRIPE_WEBHOOK_SECRET
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY
RESEND_API_KEY
SHIPPO_API_TOKEN
NEXT_PUBLIC_SITE_URL
SENTRY_DSN
NEXT_PUBLIC_POSTHOG_KEY
```

Anything prefixed `NEXT_PUBLIC_` is in the browser bundle. Assume it is public.

---

## Testing and verification

Before reporting a task complete:

1. `pnpm typecheck` and `pnpm lint` pass clean.
2. The page renders at 375px wide without horizontal scroll.
3. Both light and dark themes are legible.
4. Any Stripe flow is exercised against **test mode** with Stripe CLI webhook
   forwarding — never live keys in development.
5. Any money calculation has a unit test with at least one rounding edge case.

Use the browser to verify UI work and attach a screenshot. Do not report a
visual task done on the strength of the code alone.

---

## Things that are easy to get wrong here

**Guest checkout must work.** A first-time buyer should be able to take the
quiz and pay without creating an account. The quiz response is tied to a
`session_token` cookie and claimed to a profile later if they sign up.

**Webhooks must be idempotent.** Stripe retries. Insert the event id into
`stripe_events` first; a unique violation means it is a duplicate — return 200
and stop. Details in `docs/STRIPE.md`.

**Subscription renewals create orders too.** An `invoice.paid` event on a
subscription creates a new `orders` row with `subscription_id` set. Do not
treat subscriptions as a thing that exists outside the order system.

**The value receipt is public by token and has no auth.** Treat the token as
the secret. Never put the order's email, address, or profile id on that page.
It is designed to be screenshotted and shared.

**Inventory can go negative if you let it.** Check availability before
committing a product to a box, and surface the `low_stock` view in admin.

---

## Design bar

Read `docs/BRAND.md` and `docs/DESIGN.md` before any UI work. The bar is a
site someone trusts with their card on the first visit: real photography,
calm color, lots of space, one button per view, fast on a mid-range phone.
Never ship stand-in media, demo frames, invented reviews or fake discounts.

## Tone for anything customer-facing

Plain, warm, specific. Short sentences. No hype, no exclamation marks stacked
up, no "Get ready to be amazed." The guarantee is the pitch — state it plainly
and let the numbers carry it. Full voice notes in `docs/BRAND.md`.

Never write marketing copy that promises a specific brand or product will be
in a box. The contents vary; the value does not.
