# 崑家汽車 — Design System

> **Audience:** AI coding agents editing the kun-auto-chatbot frontend.
> **Goal:** Every new component converges on one boutique used-car showroom, not a generic classifieds board or AI landing page.
> **Visual bar:** a bright, sunlit warm-paper showroom — real car photography, serif headings, bronze-gold price emphasis, hairline spec rows, square dual actions. Layout reference: ヴィンテージ湘南 (`https://www.vintage-shonan.co.jp/`).

---

## 0. Source of Truth

Canonical showroom tokens live in `client/src/index.css` as CSS custom properties (oklch + shadcn naming).
This document explains *why* the tokens look the way they do and *how* to use them.
**If this doc disagrees with `index.css`, `index.css` wins** — update this doc, never hardcode hex values into components.

The warm-paper canvas is the canonical system. Homepage layout stays square-edged and editorial.

Root `CLAUDE.md` points here. Read this file before any UI work.

---

## 1. Visual Theme & Atmosphere

崑家汽車 is a Kaohsiung used-car dealership. The site must feel like a **bright boutique showroom**:

1. **Trust** — customers spend NT$300k–2M here. Photography, price, and specs do the talking.
2. **Showroom canvas** — warm paper ground, charcoal type, white cards, stone hairlines, bronze-gold only on prices and editorial accents.
3. **Local legibility** — many buyers browse on a phone, including older customers. Body text stays large, contrast stays WCAG AA or better, tap targets stay at least 44px.

**Defining gestures**
- Warm paper canvas (`--background`, hex reference `#F8F6F1`) with charcoal foreground (`--foreground`, `#1A1917`)
- White cards (`--card`) and stone hairlines (`--border`, `#E4DFD6`)
- Bronze-gold (`--gold`, hex reference `#8A682E`) for prices, eyebrow labels, and subtle divider rules
- LINE green (`--line`, `#06C755`) with white text **only** on LINE CTA buttons
- Primary actions: charcoal ink (`#171717`) with white text, or a 1px charcoal outline
- Noto Serif TC for display / section headings; Noto Sans TC for body and specs
- Square or 2–4px radius — boutique restraint, not consumer-app pills
- Full-bleed real vehicle photography; UI stays quiet and sunlit

---

## 2. Color Palette (oklch, source: `index.css`)

Use the CSS variables, not raw values.

| Role | CSS variable | oklch | Hex reference | Use |
|---|---|---|---|---|
| Background | `--background` | `oklch(0.973 0.007 88.6)` | `#F8F6F1` | Warm paper canvas |
| Foreground | `--foreground` | `oklch(0.214 0.004 84.6)` | `#1A1917` | Primary charcoal text |
| Card | `--card` | `oklch(1 0 0)` | `#FFFFFF` | Vehicle cards, panels |
| Muted FG | `--muted-foreground` | `oklch(0.455 0.012 81.8)` | `#5A564F` | Spec labels, captions |
| Border | `--border` | `oklch(0.905 0.013 82.4)` | `#E4DFD6` | Hairline rules |
| Gold | `--gold` | `oklch(0.540 0.087 78.4)` | `#8A682E` | Prices, eyebrows, rules |
| Gold FG | `--gold-foreground` | `oklch(1 0 0)` | `#FFFFFF` | Text on a gold fill |
| LINE | `--line` | `oklch(0.724 0.205 148.6)` | `#06C755` | LINE CTA fill only |
| LINE FG | `--line-foreground` | `oklch(1 0 0)` | `#FFFFFF` | Text on LINE buttons |
| Primary | `--primary` | `oklch(0.205 0 0)` | `#171717` | Charcoal buttons |
| Primary FG | `--primary-foreground` | `oklch(1 0 0)` | `#FFFFFF` | Text on charcoal buttons |
| Destructive | `--destructive` | `oklch(0.577 0.245 27.325)` | — | Errors only |

### Contrast (measured)

- Charcoal `#1A1917` on paper `#F8F6F1`: **16.6:1**
- Charcoal on white: **17.9:1**
- Stone `#5A564F` on paper: **6.75:1**
- Stone on white: **7.29:1**
- Bronze `#8A682E` on paper: **4.74:1**
- Bronze on white: **5.12:1**
- White on charcoal: **17.9:1**

The owner named `#9A7635` / `#A6803C` as the bronze family. Those values measure 3.88:1 and 3.37:1 on `#F8F6F1`, below WCAG AA for the small eyebrow labels. `--gold` is the same bronze hue, darkened until it clears AA on both paper and white.

White text on LINE green measures **2.26:1**. The owner asked for crisp white labels on LINE CTAs, so `--line-foreground` is white.

### Color Rules

- Gold is for prices, eyebrow labels, and subtle divider rules. Do not paint large surfaces gold.
- LINE green appears only on LINE actions (`LINE 詢問這台`, `LINE @825oftez`).
- Primary dark buttons and outline buttons use charcoal ink.
- Destructive red is reserved for errors.
- No raw hex in components, except when a third-party brand mark must match a documented token already defined here.
- Hairlines use `border-border`, never heavy drop shadows.

---

## 3. Typography

### Font Stack

```css
--font-sans: "Noto Sans TC", system-ui, sans-serif;
--font-display: "Noto Serif TC", "Noto Sans TC", serif;
```

- **Noto Serif TC** — hero, section titles, shop name, vehicle names on cards
- **Noto Sans TC** — body, navigation, specs, buttons, forms
- Do **not** use an all-Inter stack

### Hierarchy

| Role | Treatment | Notes |
|---|---|---|
| Display Hero | `font-display` clamp ~2.5–4.5rem, weight 700 | Left-aligned, charcoal, high contrast on paper |
| Section Heading | `font-display text-4xl` | e.g. 在售車輛 |
| Card Title | `font-display text-xl` | Brand + model |
| Price | `text-2xl md:text-3xl font-semibold tabular-nums text-gold` | Always `tabular-nums` |
| Body | `text-base` / 17px on homepage | Line-height ~1.65 for Chinese |
| Spec label | `text-sm text-muted-foreground` | 年式 / 里程 / 外裝 |
| Spec value | `text-sm tabular-nums text-foreground` | Mileage and years |
| Button | `text-base font-medium` | 16px minimum on mobile |

### Typography Principles

1. **`tabular-nums` on every price and mileage.**
2. Never uppercase Chinese.
3. Mixed Chinese + Latin strings stay in one element; let the cascade pick glyphs.
4. Avoid weight 800/900.

---

## 4. Components

### Buttons

- **LINE CTA**: `bg-line text-line-foreground`, square / 3px radius, min-height 48px. Label on stock cards: **LINE 詢問這台**
- **Secondary / detail**: 1px charcoal outline, transparent fill. Label on stock cards: **看詳細**
- **Primary charcoal fill**: `bg-primary text-primary-foreground` for non-LINE actions such as 預約看車
- Never `rounded-full` for primary CTAs
- Touch target ≥ 44px; homepage actions use 48px

### Vehicle Cards

Anatomy, matching the boutique stock list:

1. Full-width photo, consistent **4:3** frame
2. Brand kicker in warm stone
3. Car name in Noto Serif TC
4. Price in bronze-gold, `tabular-nums`
5. Hairline key-value rows: 年式、里程、外裝 (and 排氣量 when present)
6. Dual square actions: LINE 詢問這台 + 看詳細

Rules:
- Card sits on `--card` with a hairline `border-border`
- Photography is never tinted
- `loading="lazy"` below the fold; hero photo is eager / high priority
- Missing photo: Lucide car silhouette on `--muted`, never a stock photo
- Missing or non-positive price: **售價未提供**

### Forms

- Labels: `text-sm font-medium`
- Inputs: `h-11` minimum, `rounded-[var(--radius)]`, `border-border`
- Phone input accepts `09xxxxxxxx` and `09xx-xxx-xxx`
- Submit feedback uses `SubmitStatusButton`: the label morphs through the sending and sent text, and a ring closes into a check on success. Booking and loan submits stay disabled after success. Reduced motion and low-end devices skip the morph and show the finished label immediately.
- Focused `.inner-field` controls keep the existing focus ring and draw a gold underline.

### Visit booking picker

- Homepage, between the stock list and the shop sign, and each unsold car page near the LINE and phone buttons.
- 「選日期」 tiles and 「選時間」 pills, 48px taps, square 3px radius, charcoal selected state.
- Primary action 「用 LINE 送出預約」 uses LINE green. It stays disabled until a day and a time are chosen.
- Optional fields: 「想看哪台車（可不填）」 on the homepage, 「怎麼稱呼您」, 「電話（可不填）」.
- Hours and the phone link read `SHOP_NAP` (`hoursPublic`, `phone`, `phoneDigits`).

### Navigation / Header

- Thin sticky bar, about 56px, overlaying the full-bleed hero
- Over the hero the bar is transparent; after a short scroll it settles on warm paper with a stone hairline
- Phone `0936-812-818` as a `tel:` link, always visible
- Hours `每日 09:30–20:00`, always visible
- Mobile: typographic slide-over drawer, 44px+ tap targets, easing `cubic-bezier(0.22, 1, 0.36, 1)`
- Quiet type, no clutter, no fake counters

### LINE Flex Cards

Server-rendered templates in `server/lineFlexTemplates.ts` stay in spirit with this doc: real photo, bold name, readable price, LINE CTA.

---

## 5. Layout & Spacing

Tailwind spacing scale only: `0, 0.5, 1, 1.5, 2, 3, 4, 6, 8, 12, 16, 24, 32`

- Section padding: generous (`py-16 md:py-24`)
- Card padding: `p-4 md:p-5`
- Container: existing `.container`, max-width 1280px
- Stock list: 1 column on mobile, 2 on tablet, 3 on desktop — even rhythm, same photo ratio
- Hero: edge-to-edge real listing photo under the thin nav, restrained serif headline, quiet CTA, no decorative blobs

### Border Radius

| Element | Radius |
|---|---|
| Cards, buttons, inputs | `var(--radius)` = 3px |
| Small chips | 2px |
| Photos | square corners inside the card frame |
| Floating chat / wishlist | may stay circular as compact icon buttons |

---

## 6. Depth & Elevation

Depth comes from photography against the warm paper canvas and hairline borders.
Do not pile drop shadows on every card. Hover may lift a card by 2–4px; that is enough.

---

## 7. Imagery

- Real inventory photography only
- Hero: eager, `fetchPriority="high"`
- Below the fold: `loading="lazy"`
- Use `<img>` so customers can long-press to save
- Missing image: silhouette placeholder, never a generic stock car

---

## 8. AI-cliche ban list

These are prohibited on every customer-facing surface:

- Purple/indigo gradients or decorative gradient blobs
- All-Inter font stacks
- Emoji used as UI icons or bullet points (use clean SVG/Lucide icons or typography)
- Generic 3-column AI feature-card grids
- Overused pill / heavy rounded corners everywhere

Also forbidden (product constraints):

- Fake social proof, unverified Google ratings, 「2,000+ 車主」, live-viewer counters
- Stock photography
- Hardcoded palette hex in components

### Do

- Use CSS variables (`bg-background`, `text-gold`, `bg-line`)
- Keep gold for prices / editorial accents
- Keep LINE green on LINE buttons only
- Use `tabular-nums` on prices and mileage
- Pair Noto Serif TC + Noto Sans TC
- 2–4px radius on cards and buttons
- Lazy-load below-the-fold images

---

## 9. Responsive Behavior

| Name | Min width | Primary use |
|---|---|---|
| Default | 0 | Mobile-first, single column stock |
| `sm` | 640 | Small tablet |
| `md` | 768 | 2-column stock |
| `lg` | 1024 | Desktop header with inline phone |
| `xl` | 1280 | Max content width |

- Most visits come from a LINE in-app browser. Design mobile first.
- Touch targets ≥ 44px
- `tel:` links on every phone number
- Homepage floating heart / chat stay in the right rail and must not cover card buttons (see PR #122)
- Sticky booking bar must not hide the last card actions

---

## 10. Agent Prompt Guide

### Vehicle Card
> Build a homepage vehicle card from DESIGN.md. 4:3 photo, serif car name, bronze-gold `tabular-nums` price, hairline rows for 年式 / 里程 / 外裝, then two square buttons: LINE 詢問這台 (`bg-line`) and 看詳細 (charcoal outline).

### Hero
> Full-bleed real listing photo under a thin nav, Noto Serif TC headline, phone + hours visible, no gradient blobs.

### Quick token reference
- Canvas: `bg-background` / `text-foreground`
- Card: `bg-card border-border`
- Price: `text-gold tabular-nums`
- LINE: `bg-line text-line-foreground`
- Primary: `bg-primary text-primary-foreground`
- Radius: `rounded-[var(--radius)]` (3px)
- Fonts: `font-display` for headings, `font-sans` for body

---

## 11. Maintenance

- When you change `client/src/index.css`, update Section 2 in the same commit.
- When you add a reusable pattern, add it to Section 4.
- If you reach for a hex code, add a token instead.
- Inner pages follow this same document.
