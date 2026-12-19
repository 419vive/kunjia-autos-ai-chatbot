# 崑家汽車 — Design System

> **Audience:** AI coding agents editing the kun-auto-chatbot frontend.
> **Goal:** Every new component converges on one boutique used-car showroom, not a generic classifieds board or AI landing page.
> **Visual bar:** ヴィンテージ湘南 (`https://www.vintage-shonan.co.jp/`) — deep forest canvas, real car photography, serif headings, gold price emphasis, hairline spec rows, square dual actions.

---

## 0. Source of Truth

Canonical showroom tokens live in `client/src/index.css` as CSS custom properties (oklch + shadcn naming).
This document explains *why* the tokens look the way they do and *how* to use them.
**If this doc disagrees with `index.css`, `index.css` wins** — update this doc, never hardcode hex values into components.

Phase 1 applies the showroom canvas on the homepage (`.home-stage`). Unmigrated inner pages keep the previous light canvas so existing `bg-white` panels stay readable.

Root `CLAUDE.md` points here. Read this file before any UI work.

---

## 1. Visual Theme & Atmosphere

崑家汽車 is a Kaohsiung used-car dealership. The site must feel like a **quiet boutique showroom**:

1. **Trust** — customers spend NT$300k–2M here. Photography, price, and specs do the talking.
2. **Showroom canvas** — deep forest-green ground, warm cream type, hairline rules, gold only on prices and editorial accents.
3. **Local legibility** — many buyers browse on a phone, including older customers. Body text stays large, contrast stays WCAG AA or better, tap targets stay at least 44px.

**Defining gestures**
- Deep forest canvas (`--background`) with cream foreground (`--foreground`)
- Warm gold (`--gold`, hex reference `#C4A265`) for prices and editorial accents
- LINE green (`--line`) **only** on LINE CTA buttons
- Noto Serif TC for display / section headings; Noto Sans TC for body and specs
- Square or 2–4px radius — boutique restraint, not consumer-app pills
- Full-bleed real vehicle photography; UI stays quiet

---

## 2. Color Palette (oklch, source: `index.css`)

Use the CSS variables, not raw values.

| Role | CSS variable | oklch | Use |
|---|---|---|---|
| Background | `--background` | `oklch(0.204 0.021 162.1)` | Homepage showroom canvas |
| Foreground | `--foreground` | `oklch(0.950 0.014 84.6)` | Primary cream text |
| Card | `--card` | `oklch(0.245 0.025 158.9)` | Vehicle cards, panels |
| Muted FG | `--muted-foreground` | `oklch(0.811 0.024 82.1)` | Spec labels, captions |
| Border | `--border` | `oklch(0.38 0.024 157)` | Hairline rules |
| Gold | `--gold` | `oklch(0.729 0.089 81.2)` | Prices, editorial accents (`#C4A265`) |
| Gold FG | `--gold-foreground` | `oklch(0.204 0.021 162.1)` | Text on gold fills |
| LINE | `--line` | `oklch(0.724 0.205 148.6)` | LINE CTA fill only (`#06C755`) |
| LINE FG | `--line-foreground` | `oklch(0.204 0.021 162.1)` | Text on LINE buttons (AA contrast) |
| Primary | `--primary` | same as `--gold` | Token alias for shadcn primitives |
| Destructive | `--destructive` | `oklch(0.65 0.18 27)` | Errors only |

### Contrast (measured)

- Cream on forest: **15.4:1**
- Gold on forest: **7.4:1**
- Muted cream on forest: **9.9:1**
- Forest text on LINE green: **7.9:1**
- Forest text on gold: **7.4:1**

White text on LINE green is only 2.3:1, so LINE buttons use `--line-foreground` (forest), not white.

### Color Rules

- Gold is for prices and editorial accents. Do not paint large surfaces gold.
- LINE green appears only on LINE actions (`LINE 詢問這台`, `LINE @825oftez`).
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
| Display Hero | `font-display` clamp ~2.5–4.5rem, weight 700 | Left-aligned, cream, high contrast over photography |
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
- **Secondary / detail**: outlined cream hairline, transparent fill. Label on stock cards: **看詳細**
- **Primary gold fill**: reserved for rare editorial actions, never for LINE
- Never `rounded-full` for primary CTAs
- Touch target ≥ 44px; homepage actions use 48px

### Vehicle Cards

Anatomy, matching the boutique stock list:

1. Full-width photo, consistent **4:3** frame
2. Brand kicker in muted cream
3. Car name in Noto Serif TC
4. Price in gold, `tabular-nums`
5. Hairline key-value rows: 年式、里程、外裝 (and 排氣量 when present)
6. Dual square actions: LINE 詢問這台 + 看詳細

Rules:
- Card sits on `--card` with a hairline `border-border`
- Photography is never tinted
- `loading="lazy"` below the fold; hero photo is eager / high priority
- Missing photo: Lucide car silhouette on `--muted`, never a stock photo

### Forms

- Labels: `text-sm font-medium`
- Inputs: `h-11` minimum, `rounded-[var(--radius)]`, `border-border`
- Phone input accepts `09xxxxxxxx` and `09xx-xxx-xxx`

### Navigation / Header

- Phone `0936-812-818` as a `tel:` link, always visible
- Hours `每日 09:30–20:00`, always visible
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
- Hero: real listing photo, serif headline, no decorative blobs

### Border Radius

| Element | Radius |
|---|---|
| Cards, buttons, inputs | `var(--radius)` = 3px |
| Small chips | 2px |
| Photos | square corners inside the card frame |
| Floating chat / wishlist | may stay circular as compact icon buttons |

---

## 6. Depth & Elevation

Depth comes from photography against the forest canvas and hairline borders.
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
> Build a homepage vehicle card from DESIGN.md. 4:3 photo, serif car name, gold `tabular-nums` price, hairline rows for 年式 / 里程 / 外裝, then two square buttons: LINE 詢問這台 (`bg-line`) and 看詳細 (outline).

### Hero
> Full-bleed real listing photo, cream Noto Serif TC headline, phone + hours visible, no gradient blobs.

### Quick token reference
- Canvas: `bg-background` / `text-foreground`
- Card: `bg-card border-border`
- Price: `text-gold tabular-nums`
- LINE: `bg-line text-line-foreground`
- Radius: `rounded-[var(--radius)]` (3px)
- Fonts: `font-display` for headings, `font-sans` for body

---

## 11. Maintenance

- When you change `client/src/index.css`, update Section 2 in the same commit.
- When you add a reusable pattern, add it to Section 4.
- If you reach for a hex code, add a token instead.
- Inner pages after the homepage should follow this same document once the homepage is approved.
