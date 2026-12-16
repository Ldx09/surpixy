# Task 002: Database and box catalogue

Phase 2 (store core). Owner: Antigravity. Review: Claude, then LDX.

## Goal

The Supabase database is set up from `docs/SCHEMA.sql`, seeded with the
launch boxes, and the site shows a real catalogue at `/boxes` and a detail
page at `/boxes/[slug]`. No cart or checkout yet.

## Setup (LDX, once, before starting)

1. In the Supabase dashboard: Project Settings → API. Copy the Project URL,
   the anon key and the service_role key.
2. Put them in `.env.local` at the repo root (never commit it, never paste
   keys into a chat):
   ```
   NEXT_PUBLIC_SUPABASE_URL=...
   NEXT_PUBLIC_SUPABASE_ANON_KEY=...
   SUPABASE_SERVICE_ROLE_KEY=...
   NEXT_PUBLIC_SITE_URL=http://localhost:3000
   ```
3. Add the same three Supabase values in Vercel: Project → Settings →
   Environment Variables (all environments). Set `NEXT_PUBLIC_SITE_URL`
   there to `https://surpixymain.vercel.app` for now.

## Do

1. Install the Supabase CLI as a dev dependency and `@supabase/supabase-js`
   plus `@supabase/ssr`.
2. Turn `docs/SCHEMA.sql` into the first migration under
   `supabase/migrations/`. Apply it to the linked Supabase project
   (`supabase link`, then `supabase db push`). Keep `docs/SCHEMA.sql` as the
   readable reference.
3. Create the three clients from `AGENTS.md`:
   `lib/supabase/client.ts` (browser), `lib/supabase/server.ts` (server
   components, anon key + cookies), `lib/supabase/admin.ts` (service role,
   server only, with `import "server-only"` at the top).
4. Write `supabase/seed.sql` with these box templates (prices in cents,
   `min_value_ratio` 0.85, all `is_active`, no Stripe price ids yet):

   | slug | name | line | tier | price | items |
   |---|---|---|---|---|---|
   | made-for-you-mini | Made for you, Mini | personalized | mini | 5900 | 4 |
   | made-for-you-classic | Made for you, Classic | personalized | classic | 8900 | 5 |
   | made-for-you-premium | Made for you, Premium | personalized | premium | 12900 | 6 |
   | cozy-night-in | Cozy night in | themed | classic | 8900 | 5 |
   | desk-upgrade | Desk upgrade | themed | classic | 8900 | 5 |
   | valentines | The Valentine's box | themed | classic | 8900 | 5 |
   | gamer | Gamer | collector | classic | 8900 | 5 |
   | card-collector | Card collector | collector | classic | 8900 | 5 |

   Taglines and descriptions: one short plain sentence each, in the voice
   from `docs/BRAND.md`. No brand names, no promised items. Also seed the
   `tags` table with the interest, age band and avoid tags listed in the
   quiz section of `docs/SPEC.md`. Run the seed against the project.
5. `/boxes`: server component. Lists active templates grouped by line
   (Made for you, Ready to ship, Collector). Card per box: 4:5 image area,
   name, tagline, price with `formatCents`, guarantee badge. While there
   are no photos, the image area is a calm `mist` panel with the spark
   mark, not a grey box and not a stock photo.
6. `/boxes/[slug]`: server component, 404 for unknown or inactive slugs.
   Layout from the "Box page" section of `docs/DESIGN.md`: image left,
   details right (name, price, item count, value range computed from
   `price × min_value_ratio`, guarantee badge, a disabled "Add to cart"
   button labeled "Orders open February 1"). Below: "What's usually inside"
   by category, and a short FAQ.
7. Shared nav and footer components per `docs/DESIGN.md` sections 1 and 8,
   used on these pages and the home placeholder.
8. `generateMetadata` on both pages (title, description). Revalidate the
   catalogue every 60 seconds.

## Don't

- Don't build cart, checkout, Stripe, auth or admin yet.
- Don't put the service role key anywhere a client component can import it.
- Don't invent reviews, customer numbers or product brands.

## Done when

- `pnpm typecheck`, `lint`, `test`, `build` pass.
- A test for the value-range helper (5900 × 0.85 = $50.15, rounded up to
  whole cents).
- Screenshots of `/boxes` and one box page at 375px and 1440px attached.
- The Vercel preview for the PR shows the catalogue with real data.
- One pull request from `task/002-database-catalogue`.
