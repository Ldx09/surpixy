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
- Scrolling: the lid lifts, light spills out, the tissue opens and the
  camera eases into the glow.
- The film cross-fades into three real product photos, one per scroll
  step, each with a small white card: item name and retail price.
- Last step: "Paid $59 · Inside $67.40" over the three items together,
  marked "Example box". Then the stage releases and the page scrolls on.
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

The film is made without a camera. It shows **the box, not the products**:
the products in it would otherwise be invented, and the receipt cards
promise real retail prices.

**What the film shows (about 10 seconds, ~240 frames landscape, ~120 portrait)**

1. A closed kraft mailer with the Surpixy label, on a pale surface, soft
   window light from the left, shallow depth of field.
2. The lid lifts slowly. Soft light spills out of the box.
3. Tissue paper folds open.
4. The camera eases down toward the opening and the frame fills with
   warm light.
5. The film ends there. The page then cross-fades into real product photos,
   each with its price card, and the "Paid $59 · Inside $67.40" summary.

**How it gets made: Blender, scripted ($0)**

- Antigravity writes a Python script that builds the whole scene in Blender:
  the kraft box with a procedural cardboard texture, the label from
  `public/brand/label.svg`, the tissue, the lighting, and the camera path.
- It renders on your computer with Cycles, both cuts, and exports WebP
  frames into `public/film/landscape/` and `public/film/portrait/`.
- Because it's a script, the film can be re-rendered any time: a new label,
  a different box size, a holiday version.
- Task brief: `docs/tasks/010-hero-film.md`.

**AI video (backup only)**: Veo in Google's AI tools can make a box-opening
clip from a text prompt. Use it only if the Blender render isn't good enough,
and only for the box and the light, never for products. Clips can't be
re-rendered exactly, so frame timing is harder to control.

**Products are never rendered or AI-generated.** They come from real photos:
your own phone photos, or the supplier's product images where the supplier's
terms allow retailers to use them (Faire generally does).

**Until the film exists**: the hero shows the headline and one still render
of the closed box, with the film slot built and waiting. Never ship the
Scrolltide demo frames.

## Product images for launch

- Closed box with label, front and 45 degrees
- Open box, contents visible, from above
- Each box line: one hero shot, 4:5
- Valentine's box: one hero shot
- A printed value receipt on the tissue
- Hands holding an item (for How it works)

Box shots come from the same Blender scene as the film, so everything
matches. Item shots: phone photos on a plain light surface near a window,
or supplier images.
