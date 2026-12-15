# BRAND.md — Surpixy design system

Version 2, December 2026. Replaces the navy-and-orange system. Use these
tokens and rules as written. Don't add colors, fonts or type sizes.

The direction in one line: **calm, premium, photography-led.** The site
should feel like a well-made product page from a company that has been
around for years. Color comes from soft tinted bands and real photos, not
from loud UI. Nothing is "funky."

---

## The mark

The four-pointed spark with a centered dot, beside the SURPIXY wordmark.

```svg
<svg viewBox="0 0 36 36" fill="none" xmlns="http://www.w3.org/2000/svg">
  <path d="M18,2 C20,8 28,14 34,18 C28,22 20,28 18,34 C16,28 8,22 2,18 C8,14 16,8 18,2Z"
        fill="currentColor"/>
  <circle cx="18" cy="18" r="3.2" fill="var(--spark-dot)"/>
</svg>
```

- **One flat color only**: Harbor on light grounds, white on Ink. No
  gradients. The same mark goes on a kraft-box label printed in one ink,
  so it has to work as a single color.
- The dot takes the background color. Below 20px, drop the dot.
- Wordmark: `SURPIXY` in Geist SemiBold (600), letter-spacing 0.06em.
- Clear space on every side equals the height of the spark.
- Never stretch, rotate, outline, shadow, recolor outside the palette, or
  place on a busy photo.

---

## Color

```css
:root {
  /* grounds */
  --porcelain: #F6F7F9;   /* page background */
  --white:     #FFFFFF;   /* cards, sheets */
  --ink:       #0F1B2D;   /* text, dark sections */
  --slate:     #5B6678;   /* secondary text */
  --hairline:  #E2E6EC;   /* 1px borders */

  /* accent — one per screen region */
  --harbor:    #2D55C8;   /* buttons, links, the mark */
  --harbor-700:#2244A6;   /* hover */

  /* soft support — tint bands and illustrations only */
  --mist:      #E3EAF6;   /* blue tint band */
  --sage:      #DCEBE4;   /* green tint band; guarantee met */
  --sage-ink:  #2F6B55;   /* text on sage */
  --lilac:     #ECE8F7;   /* lilac tint band */

  /* material — appears in photography, never in UI chrome */
  --kraft:     #C9A57E;

  --danger:    #B3261E;
}

[data-theme="dark"] {
  --porcelain: #0B1422;
  --white:     #121D2F;
  --ink:       #EEF2F8;
  --slate:     #9AA6B8;
  --hairline:  #22304A;
  --harbor:    #7C9BF2;
  --harbor-700:#9BB3F5;
  --mist:      #16233A;
  --sage:      #15302A;
  --sage-ink:  #9FD3BD;
  --lilac:     #1F1D36;
}
```

Rules:

- **Harbor is the only accent.** The buy button, links, the mark. Never
  two Harbor-filled buttons side by side.
- **Multicolor comes from bands.** Sections alternate porcelain, mist,
  sage and lilac backgrounds. That's where the calm color lives.
- Blue sits well against kraft brown in photos. That's the point of the
  palette; let the photos carry the warmth.
- No orange, no red except for errors, no gradients in UI, no neon, no
  glassmorphism.

Contrast: Harbor on white is about 6:1 and Ink on porcelain about 16:1.
Slate is for secondary text at 14px and above only.

---

## Type

One family: **Geist** (Google Fonts, free). **Geist Mono** for the value
receipt and order numbers only.

```css
--font-sans: 'Geist', system-ui, sans-serif;
--font-mono: 'Geist Mono', ui-monospace, monospace;
```

| Token | Size / line-height / tracking | Weight | Use |
|---|---|---|---|
| `display` | clamp(44px, 6vw, 80px) / 1.02 / -0.035em | 600 | Homepage hero only |
| `h1` | clamp(34px, 4vw, 52px) / 1.06 / -0.03em | 600 | Page titles |
| `h2` | clamp(26px, 3vw, 36px) / 1.12 / -0.02em | 600 | Section heads |
| `h3` | 20px / 1.3 / -0.01em | 600 | Card titles |
| `lead` | 19px / 1.55 | 400 | Intro paragraphs |
| `body` | 16px / 1.6 | 400 | Default |
| `small` | 14px / 1.5 | 400 | Secondary |
| `label` | 13px / 1.4 / 0.01em | 500 | Form labels, meta |

- Sentence case everywhere except the wordmark.
- Prices use `font-variant-numeric: tabular-nums`.
- No italics for decoration. No all-caps eyebrows. No mixed serif accents.

---

## Layout

- Max content width 1280px. Gutters: 20px mobile, 32px tablet, 48px desktop.
- 8px spacing grid: 8, 16, 24, 32, 48, 64, 96, 128. Sections get 96–128px
  vertical padding on desktop, 64px on mobile.
- Radii: 10px inputs, 16px cards, 24px large media, 999px buttons.
- Borders are 1px `--hairline`. **No drop shadows**, except a single soft
  shadow on the cart drawer.
- Photography is full-bleed or in 24px-radius frames. Never small stock
  thumbnails.

---

## Components

**Primary button**: Harbor fill, white text, Geist 500 16px, 52px tall,
24px horizontal padding, pill. Hover: `--harbor-700`. One per view.

**Secondary button**: white fill, 1px hairline, Ink text, same shape.

**Text link**: Harbor, underline on hover only.

**Card**: white, 1px hairline, 16px radius, 24px padding. No shadow.

**Guarantee badge**: sage background, sage-ink text, pill, `label` size,
a small check icon. Text: "85%+ of your price in retail value".

**Price**: Geist 600 with tabular numerals. Was/now prices are not used;
Surpixy doesn't do fake discounts.

**Value receipt**: white sheet, Geist Mono for the item rows and totals,
the ratio as a large Geist 600 number in sage-ink.

Icons: Lucide, 1.5px stroke, 20px. No emoji anywhere.

---

## Motion

- Smooth scroll with Lenis on marketing pages only. Never on checkout,
  account or admin.
- The homepage has **one** scroll moment: the box-opening film (see
  `docs/DESIGN.md`). Everything else stays still or does a quiet reveal:
  16px rise and fade, 500ms, `cubic-bezier(0.2, 0.7, 0.2, 1)`, once.
- Hover transitions 150ms.
- `prefers-reduced-motion`: the film becomes a still image sequence the
  user taps through; reveals are off.

---

## Voice

Plain, warm, specific. Short sentences, real numbers, say what happens
next.

| Context | Write | Don't write |
|---|---|---|
| CTA | "Choose your box" | "Unlock the magic!" |
| Guarantee | "At least 85% of what you pay, in real retail value. The receipt in the box shows it." | "Insane value guaranteed!!" |
| Empty cart | "Nothing in here yet." | "Your cart is feeling lonely :(" |
| Error | "That card was declined. Try another one?" | "Oops! Something went wrong!" |
| Shipping | "Packed in 2 days, at your door in 3 to 5." | "Lightning-fast shipping!" |

Never promise a specific brand or item in a box. Never invent reviews,
customer counts or press logos. Social proof appears only once it's real.

---

## Accessibility

- 4.5:1 contrast minimum for text; visible 2px Harbor focus ring, 2px offset.
- 44×44px minimum touch targets.
- Every image has alt text written for a person, not a filename.
- The quiz and checkout are fully keyboard usable.
