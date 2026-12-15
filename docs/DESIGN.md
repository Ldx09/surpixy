# DESIGN.md — Surpixy page design

Tokens and rules live in `docs/BRAND.md`. This file says what each page
looks like and why. Build pages to match it; if something here can't be
built well, raise it rather than improvising.

---

## The standard

Judge every screen against one question: **would someone trust this site
with their card on the first visit?** Premium here means:

- Real photography of real boxes and products. No stock, no AI-generated
  product images, no grey placeholders in production.
- Lots of space. One idea per section. One button per view.
- Quiet type, calm color, nothing that moves unless it's the one scroll
  moment.
- Every claim is specific and true: prices, value, shipping times, the
  return policy.
- Fast. A page that stutters on a phone looks cheap no matter how it's
  designed.

---

## Homepage, top to bottom

### 1. Navigation

Porcelain background, 72px tall, hairline bottom border once scrolled.
Left: mark + wordmark. Center (desktop): Boxes, How it works, Guarantee.
Right: cart icon with count. Mobile: mark, cart, menu.

### 2. Hero: the box-opening film

The one scroll moment, built from the Scrolltide AI Studio NAÏADE pattern
(a pinned stage, a frame sequence played by the scrollbar). See
"The film" below for the media.

- First screen, before scrolling: a closed kraft box with the Surpixy label,
  shot from above at an angle, on a soft porcelain surface. Headline left
  (desktop) or above (mobile): **"Open more than you paid for."** Sub:
  "Mystery boxes with at least 85% of their price in real retail value.
  The receipt inside proves it." Primary button: "Choose your box".
- Scrolling: the lid lifts, tissue parts, and the camera moves in to three
  items one by one. As each holds, a small white card lands beside it with
  the item name and its retail price.
- End of the film: the full box from above, contents laid out, and a card:
  "Paid $59 · Inside $67.40". Then the stage releases and the page scrolls on.
- Phone: a portrait cut of the same film, about 120 frames instead of
  ~240, under 6 MB total.

### 3. The guarantee (sage band)

Two columns. Left: h2 "Every box comes with a receipt", two sentences on
how values are set (common retail price, not the highest one found online)
and what happens if a box falls short (tell us within 14 days, we make it
right). Right: a real value receipt, rendered from the receipt component,
tilted 2 degrees like a paper slip.

### 4. Three ways to buy (porcelain)

Three cards in a row (stacked on mobile), each with a 4:5 photo:

- **Made for you**: take a 90-second quiz, we build around it.
- **Ready to ship**: themed boxes, out the door in 2 days.
- **Collector**: one focused box for gamers, card collectors and more.

Each card shows "From $59" and links to its box page.

### 5. How it works (mist band)

Three steps in a row with a small line icon each: Choose a box → We pack
it by hand → Open it, check the receipt. One sentence each.

### 6. Seasonal feature (lilac band, Jan 15 to Feb 9)

The Valentine's box: one large photo, h2 "Give a box they'll open twice",
the order-by date for Feb 14 delivery, one button. Removed after Feb 9.

### 7. FAQ (porcelain)

Six questions in an accordion: what's inside, how values are set, shipping
time, returns, gifting, subscriptions (coming in March).

### 8. Footer (Ink)

Mark in white, three link columns (Shop, Help, Company), policies, contact
email, "Surpixy LLC". No social icons until the accounts have posts.

---

## Other pages

- **Box page**: large photo gallery left, details right: name, price, what
  to expect (item count, value range), the guarantee badge, quantity, buy
  button. Below: what's typically inside (categories, never brands), FAQ.
- **Quiz**: one question per screen, big tappable option cards, a thin
  progress bar, back always works. Ends on a recommended box.
- **Cart**: a drawer from the right, not a page. Checkout goes to Stripe.
- **Value receipt** (`/receipt/[token]`): the paper-slip sheet centered on
  porcelain, share button below. No customer details.
- **Account, checkout success, admin**: plain and fast. No film, no Lenis,
  same tokens.

---

## The film: how the media gets made

The homepage depends on one short piece of footage. In order of preference:

**A. Filmed (best, $0).** Real footage beats any render.

- Phone in 4K at 60fps, locked on a tripod or a stack of books, about 45
  degrees above the box.
- Big window light from one side, a white foam board on the other side to
  soften shadows. No overhead lights, no flash.
- Surface: a plain light grey or white board.
- One slow take, about 12 seconds: lid lifts, tissue opens, then the camera
  stays still while a hand lifts three items one at a time and sets them
  down. Shoot it 5 times and pick the cleanest.
- Then a portrait version of the same take for phones.
- The footage is cut into frames with ffmpeg; Antigravity handles that.

**B. Rendered (fallback, $0).** If filming isn't possible before Jan 18,
the same shot is rendered in Blender from a kraft-box model and free,
commercially licensed props (Poly Haven, CC0). It looks good, but less
real than A.

**Until either exists**: the hero shows the headline and a single still
photo, with the film slot built and waiting. The page must never ship
with the Scrolltide demo frames or any stand-in media.

---

## Product photography list (for launch)

- Closed box with label, front and 45 degrees
- Open box, contents visible, from above
- Each box line: one hero shot, 4:5
- Valentine's box: one hero shot
- A printed value receipt on the tissue
- Hands holding an item (for How it works)

All on the same light surface and window light as the film, so the site
looks like one shoot.
