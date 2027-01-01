# 崑家汽車 — Design rules

> **Audience:** people and coding agents adding or changing pages in `kun-auto-chatbot`.
> **Source:** live tokens, CSS, and components. If this file and the code disagree, the code wins — then update this file.
> **Canonical tokens:** `client/src/index.css`. Homepage extras: `client/src/home-premium.css`. Inner pages: `client/src/inner-pages.css`. Motion: `client/src/motion.css`, `client/src/lib/motionPolicy.ts`.
> **Tailwind:** v4 via `@tailwindcss/vite`. There is no `tailwind.config.*`. Theme tokens are the `@theme inline` block in `index.css`.

Read this file before any UI work. Older notes in `docs/DESIGN.md` are superseded by this file.

Where the live code does not follow a single pattern, the row is marked **current inconsistency**. Do not silently pick one side.

---

## 0. How to use

| Rule | Detail |
|---|---|
| Tokens, not new hex | Use `bg-background`, `text-foreground`, `text-gold`, `bg-line`, `border-border`. |
| New pages | Match the warm-paper showroom: paper canvas, white cards, stone hairlines, charcoal type, bronze prices. |
| Phone first | Most visits are phones, including older buyers. Body text stays large. Taps stay large. |
| Language | Customer-facing copy is Traditional Chinese (Taiwan). |

---

## 1. Colors

Hex values below are the published references. CSS stores most of them as oklch.

| Role | Token | Hex | CSS | Use |
|---|---|---|---|---|
| Page background | `--background` | `#F8F6F1` | `oklch(0.973 0.007 88.6)` | Warm paper canvas |
| Surface / card | `--card` | `#FFFFFF` | `oklch(1 0 0)` | Cards, panels |
| Border | `--border` | `#E4DFD6` | `oklch(0.905 0.013 82.4)` | Hairlines |
| Text | `--foreground` | `#1A1917` | `oklch(0.214 0.004 84.6)` | Body and headings |
| Muted text | `--muted-foreground` | `#5A564F` | `oklch(0.455 0.012 81.8)` | Captions, spec labels |
| Bronze | `--gold` | `#8A682E` | `oklch(0.540 0.087 78.4)` | Prices, eyebrows, focus rings |
| Gold accent | `--accent-pop` | `#FFC233` | raw hex | Homepage marks, plus the stock-card hover and focus glow |
| LINE green | `--line` | `#06C755` | `oklch(0.724 0.205 148.6)` | LINE controls only |
| LINE label | `--line-foreground` | `#FFFFFF` | `oklch(1 0 0)` | Default LINE button text |
| Primary fill | `--primary` | `#171717` | `oklch(0.205 0 0)` | Non-LINE charcoal buttons |
| Showroom green | `--showroom-green` | fallback `#1d4438` | `oklch(0.32 0.04 160)` | Homepage walk-in header and stage |

`--accent-pop` (`#FFC233`) is used for:

1. The keyword 「實車」
2. The featured-stock label
3. The 4px rule above `#featured`
4. The 2px outline and soft glow on a hovered or keyboard-focused stock card  
   The outline on the entrance secondary button also uses it. Prices, mileage, photos, LINE, and phone stay off this gold.

`--accent-pop-ink` (`#8A5300`) is defined and unused. `--accent-pop-on` is `#1A1917`.

### Contrast (WCAG, hex pairs)

AA needs **4.5:1** for normal text and **3:1** for large text (about 18px+ or 14px+ bold).

| Pair | Ratio | AA |
|---|---|---|
| `#1A1917` on `#F8F6F1` | 16.27:1 | Pass |
| `#1A1917` on `#FFFFFF` | 17.57:1 | Pass |
| `#5A564F` on `#F8F6F1` | 6.75:1 | Pass |
| `#5A564F` on `#FFFFFF` | 7.29:1 | Pass |
| `#8A682E` on `#F8F6F1` | 4.74:1 | Pass for normal text |
| `#8A682E` on `#FFFFFF` | 5.12:1 | Pass |
| `#1A1917` on `#FFC233` | 10.89:1 | Pass |
| `#FFC233` on `#F8F6F1` | 1.49:1 | Fail as text. Use gold accent as a fill or a large keyword on the dark walk-in stage, not as small text on paper. |
| `#FFFFFF` on `#06C755` | 2.26:1 | Fail |
| `#1A1917` on `#06C755` | 7.79:1 | Pass |
| `#FFFFFF` on `#171717` | 17.93:1 | Pass |
| `#FFFFFF` on `#1d4438` | 10.85:1 | Pass |

**Current inconsistency:** `--line-foreground` is white. Homepage cleanup CSS overrides some LINE buttons to `#1A1917` on `#06C755`. Other LINE buttons still use white. New LINE buttons should keep LINE green and must stay readable; do not invent a third LINE color.

**Current inconsistency:** several files hardcode `#06C755`, `#8A682E`, `#1A1917`, or `#1d4438` instead of tokens (`CarRunway.tsx`, homepage cleanup rules, showroom fallbacks).

LINE green stays on LINE elements only: LINE buttons, LINE marks, and LINE chat actions. Do not paint non-LINE chrome with `#06C755`.

---

## 2. Type

Fonts load from Google Fonts in `client/index.html`:

- **Noto Sans TC** 400 / 500 / 700 — body, specs, buttons (`--font-sans`)
- **Noto Serif TC** 600 / 700 — headings (`--font-display`)

`index.css` sets `h1`, `h2`, `h3`, and `.font-display` to the serif stack.

| Surface | Body size | Line height | Source |
|---|---|---|---|
| Homepage `.home-stage` | 17px | 1.65 | `home-premium.css` |
| Inner pages `.public-stage` | 16px | 1.65 | `inner-pages.css` |
| Booking picker lead | 16px | 1.6 | `booking-picker.css` |

**Phone body minimum for new work: 16px.** Older buyers read this site on a phone.

| Role | Live treatment |
|---|---|
| Homepage hero title | `clamp(2.4rem, 5.4vw, 4.4rem)`, line-height 1.12; phone `clamp(2.1rem, 9vw, 2.8rem)`. Desktop cinematic fly-through uses `clamp(3.2rem, 8vw, 7.2rem)`. |
| Inner page title | `clamp(1.75rem, 3vw, 2.75rem)`, line-height 1.2, weight 700 |
| Homepage display | `.font-display` weight 700, line-height 1.15 |
| Stock card name | `font-display text-xl` |
| Stock card price | `text-3xl` / 30px, `tabular-nums`, `text-gold` |
| Inner card price | `text-2xl`, `tabular-nums`, `text-gold` |
| Specs | 16px on homepage stock cards after cleanup; `text-sm` on list cards |
| Buttons | 16px default; homepage stock LINE label 19px / 700 after cleanup |

Always `tabular-nums` on prices, mileage, years, and phone numbers.

**Current inconsistency:** many captions, footer links, breadcrumbs, and badges still use `text-xs` (12px) or 10px masthead subtitles. New body copy on phones stays at 16px or larger. Do not shrink reading text to fit a layout.

**Current inconsistency:** shadcn `Button` defaults to `text-sm` (14px) and `h-9` (36px). Public CTAs use the `.btn-*` classes instead.

---

## 3. Spacing, radius, shadow

There is no custom spacing theme. Use the Tailwind default scale already in the markup (`p-4`, `gap-2`, `py-10`, …) or the rem values already in the CSS files.

| Item | Live value |
|---|---|
| `--radius` | `3px` |
| `--radius-sm` / `md` / `lg` / `xl` | `calc(--radius ± …)` → −1px / 1px / 3px / 7px |
| Public cards and `.btn-*` | `var(--radius)` (3px) |
| Homepage logo / phone chip | 2px |
| Container | full width; padding 1rem, 1.5rem from 640px, 2rem from 1024px; max-width 1280px from 1024px |
| Stock grid | 1 column; 2 from 768px; 3 from 1024px. Gap `2.5rem 1.5rem`; cleanup uses 48px |
| Stock card padding | `p-4 md:p-5`; cleanup 20px / 24px |
| Inner section | `.inner-section` `2.5rem 0` |
| Featured block | `5rem 0 3.5rem`; phone cleanup 72px |
| Shop sign | `5.5rem 0` |
| Masthead height | `--nav-h: 3.5rem` (56px) |
| Booking tiles | 48px min height; day tiles 4.5rem |

Shadows:

| Surface | Live shadow |
|---|---|
| Stock cards, shadcn `Card` | `none` / `shadow-none` |
| Stock card hover / focus | 2px `--accent-pop` outline plus `0 0 16px` gold glow. Fine pointer only. |
| Hairline | `1px solid var(--border)` |
| Shop board | `0 4px 8px rgba(0, 0, 0, 0.12)` |
| Runway loupe | `0 8px 24px rgba(0, 0, 0, 0.18)` |

**Current inconsistency:** `--radius-sm` computes to a negative value. Walk-in buttons use 8px radius. The desktop LINE hover bubble uses a LINE-style rounded shape. shadcn dialogs, badges, and some inputs use `rounded-lg` / `rounded-md`. New public cards and CTAs stay on `var(--radius)`.

**Current inconsistency:** depth on public cards is the hairline, not a drop shadow. Overlay chrome already has the shadows listed above.

---

## 4. Motion

`motion.css` comment: keep approved UI motion inside **150–300ms** and **ease-out**. Homepage CSS also uses longer editorial timings. Both exist.

Shared easing on the homepage: `--ease-enter` and `--ease-hover` = `cubic-bezier(0.22, 1, 0.36, 1)`.

| Motion | Duration | Easing | Where |
|---|---|---|---|
| Booking tile color | 180ms | `cubic-bezier(0.22, 1, 0.36, 1)` | `booking-picker.css`, only when `data-motion=on` |
| Stock card gold hover | 180ms | `ease-out` | outline and glow, fine pointer only |
| LINE hover bubble | 0ms | — | pre-rendered text, shown on pointerenter and focus |
| Magnetic return | 250ms | same cubic | `magnetic.ts`; follow uses 80ms linear |
| Favorite fly / pulse | 280ms | same cubic | `favoriteFly.ts`, `motion.css` |
| Masthead settle | 280ms | `--ease-enter` | `home-premium.css` |
| FLIP | 300ms | same cubic | `flip.ts` |
| Sticky booking bar | 300ms | `ease-out` | `StickyBookingBar.tsx` |
| Stock card reveal | 420ms | `--ease-enter` | opacity + transform + clip-path |
| Nav drawer | 420ms | `--ease-enter` | transform |
| Card photo hover | 480ms | `--ease-hover` | transform |
| Heading mask | 560ms | `--ease-enter` | transform |
| Hero line | 620ms | `--ease-enter` | transform |
| Runway slide | 0.72s | `cubic-bezier(.22, .8, .2, 1)` | `index.css` |
| Runway camera | 0.95s | `cubic-bezier(.16, .84, .32, 1)` | scale |
| Hero photo settle | 1200ms | `--ease-enter` | scale |

### Rules that match current guards

| Rule | Live behavior |
|---|---|
| Prefer transform and opacity | Homepage comment and most reveals. |
| One moving effect at a time | Not enforced in code. New work should not start a second decorative motion while another is running. |
| `prefers-reduced-motion` | Show the final state. Reveals add `is-in` immediately. Runway and the LINE hover bubble stop or hide. |
| Low-end / save-data | `allowUiMotion()` is false when `hardwareConcurrency <= 4` or `saveData`. `html[data-motion=off]`. |
| Lazy-load motion code | `desktopEffects` loads only for `(pointer: fine) and (min-width: 1024px)`. Featured cover, booking picker, gallery, and vehicle video use dynamic `import()`. |
| Grain / parallax | Optional, not the default for a new page. |
| Phones | No heavy 3D. |

Grain that already exists: noise on the car-cover cloth, walk-in facade, and featured band.

Parallax that already exists: unused `HomeHero.tsx` still contains scroll parallax. The live homepage opens with `DriveHero`, then `WalkInShowroom`.

Desktop cinematic chapters (fine pointer, width ≥ 768, motion allowed, no Save-Data) live in the lazy `cineMotion` and `heroDriveScrub` chunks. Hero headlines fly and swap with transform/opacity. The walk-in listing photo pushes in with scale. The statement words brighten on scroll. The featured split wipes vertically. Phones, coarse pointers, reduced motion, and Save-Data keep the static hero, the swipe featured carousel, and the full statement sentence at 16px or larger.

**Current inconsistency:** several homepage transitions animate `background-color`, `border-color`, `color`, `background-size`, or `clip-path`, not only transform and opacity.

**Current inconsistency:** stock-card reveal uses `clip-path`. Nav underline uses `background-size`.

**Current inconsistency:** `HomeHero.tsx` parallax does not check `allowUiMotion()` / low-end devices; it only checks reduced motion. The component is not mounted on the current homepage.

**Current inconsistency:** vehicle detail can open a Remotion showcase and a video tab on phones. New phone pages should use a static listing photo unless the visitor explicitly opens media.

**Current inconsistency:** `motion.css` asks for 150–300ms, while homepage editorial motion runs 420–1200ms.

---

## 5. Components

Touch targets: public taps should be at least **44px**. Live public buttons often use 44px (`min-h-11`), 48px (`min-h-12` / `.btn-*` 3rem), or 56px on homepage stock LINE.

**Current inconsistency:** homepage masthead phone and LINE chips are `min-height: 2.5rem` (40px). shadcn default buttons are 36px. Compare text on the stock card is a text button that cleanup raises to 44px.

### Car card

Keep the live labels. Do not rename them.

| Card | Labels and actions | Source |
|---|---|---|
| Homepage stock `HomeVehicleCard` | Status badge **已售出** or **已預訂** when not available. Actions **LINE 詢問這台車**, **看詳細**, and **加入比較**. Photo 4:3. Price `text-gold tabular-nums`. Specs `年式 · 里程 · 外裝 · 排氣量`. Desktop hover or focus shows the prefilled LINE bubble and the gold card glow. | `HomeVehicleCard.tsx` |
| List `VehicleListCard` | Badge **在售** / **已預訂** / **已售出**. Actions **LINE 詢問這台車** and **看詳細**. Same photo, price, specs, gold hover, and desktop LINE bubble. | `VehicleListCard.tsx` |
| Featured row | Badge **新到車** on the newest car. Link **看這台車**. Cover copy **新到車 · 拉開車罩**. | `FeaturedAccordion.tsx`, `featuredStock.ts` |
| Runway | **LINE 詢問這台車** | `CarRunway.tsx` |
| Vehicle page | **LINE 詢問這台**, or **LINE 詢問類似車款** when sold. **預約看車**. | `VehicleLanding.tsx` |

Stock cards, list cards, and the runway use **LINE 詢問這台車**. The vehicle page keeps **LINE 詢問這台**, or **LINE 詢問類似車款** when sold.

Missing photo: Lucide car silhouette on `--muted`. Missing price: **售價未提供**.

Homepage LINE prefill lives in `client/src/lib/homeLineInquiry.ts`.

### Primary LINE CTA

Homepage stock LINE button: `.btn-line`, label **LINE 詢問這台車**, min-height 48px, cleanup 56px / 19px.

List cards use the same **LINE 詢問這台車** wording. The vehicle page keeps **LINE 詢問這台**.

### Book a viewing

| Piece | Live behavior |
|---|---|
| Label | **預約看車** |
| Picker | `BookingPicker` / `BookingPickerLazy`. Homepage between stock and shop sign. Unsold vehicle pages under the CTA row. |
| Send | **用 LINE 送出預約**. Disabled until day and time are chosen. |
| Hours / phone | `SHOP_NAP.hoursPublic`, `SHOP_NAP.phone`, `SHOP_NAP.phoneDigits` |
| Taps | 48px tiles and slots, 3px radius |
| Load | Picker JS/CSS load when the reserved block enters the viewport |
| Older form | `/book-visit` still exists. Vehicle page still links **預約看車** there as well as showing the picker. |

**Current inconsistency:** vehicle pages offer both the inline picker and a `/book-visit` link.

### Sticky bottom bar

`StickyBookingBar` on the homepage and on public shells that pass `bookingBar`.

| Variant | Left | Right | Visibility |
|---|---|---|---|
| `showroom` (default) | **撥打電話** | **LINE 詢問** on showroom green | `lg:hidden`, appears after `scrollY > 100`, 52px |
| `default` | **撥打電話** | **LINE 詢問** `bg-line` | same, 44px |

Safe-area padding is applied. The bar must not cover the last card actions.

**Current inconsistency:** showroom sticky LINE uses `--showroom-green`, not `--line`. Default sticky LINE uses `--line`.

---

## 6. Content

| Rule | Live source / note |
|---|---|
| Traditional Chinese (Taiwan) | `index.html` `lang="zh-TW"` |
| Plain wording | Short sentences a middle-school reader can follow. The Kaohsiung citation page is the current plain-language example. |
| Real listing data only | Cards read `vehicle.list` fields. Do not invent mileage, price, year, or photos. |
| Shop name, address, hours, phone | Read `SHOP_NAP` in `shared/shopConfig.ts`. Aliases `SHOP_NAME`, `SHOP_ADDRESS`, `SHOP_PHONE`, `SHOP_HOURS` point at the same object. |
| Published NAP today | 崑家汽車 · 高雄市三民區大順二路269號 · 0936-812-818 · 每日 09:30–20:00 · LINE `@825oftez` |
| Unconfirmed claims | Do not add founding year, 「40+ years」 / 「在地 N 年」, third-party certification, or free certification on new copy until the owner confirms. |

`SHOP_NAP` comment: other platforms list different phones and hours; the owner has not confirmed which set is correct. Keep the published values above until that confirmation.

**Current inconsistency:** many client files still hardcode the phone, address, and hours (`HomeNav.tsx`, `WalkInShowroom.tsx`, `PublicPageShell.tsx`, `BookVisit.tsx`, `SeoFooter.tsx`, `VehicleLanding.tsx`). New pages should import `SHOP_NAP`.

**Current inconsistency:** live copy still states founding year, years in business, and third-party certification in `Home.tsx` shop sign, `SeoFooter.tsx`, `VehicleLanding.tsx`, `index.html` (older title already changed), `seo.ts`, blogs, and service-area FAQs. `FOUNDING_YEAR = 1986` remains in `shopConfig.ts`. New pages follow the unconfirmed-claims rule above and do not copy those sentences.

**Current inconsistency:** `SHOP_HOURS` is `週一至週日 9:30-20:00` while public UI uses `SHOP_NAP.hoursPublic` (`每日 09:30–20:00`).

Listing photos come from inventory.

---

## 7. Performance budget

CI today runs typecheck, production build, and Playwright smoke (`.github/workflows/ci.yml`). It does not measure gzip or Lighthouse. Recent homepage PRs still used this budget in the journal:

| Metric | Budget per PR |
|---|---|
| Main entry JS | **+ ≤ 1 KB gzip** versus the PR base |
| Lighthouse mobile performance | drop **≤ 2** points |
| LCP | **+ ≤ 100 ms** |
| CLS | **≤ 0.05** |
| TBT | **+ ≤ 50 ms** |

Keep decorative motion, 3D, video, and the booking picker off the main entry. Lazy-load them.

A docs-only change does not add client JS.

---

## 8. Domain

The public site stays on the Railway URL:

`https://claude-code-remote-production.up.railway.app`

`server/seo.ts` `siteBaseUrl()` returns that host. Do not add a custom domain. Do not change Railway settings or environment variables as part of design work.

---

## 9. Anti-slop checklist

Do not ship these on customer-facing pages:

- [ ] Purple or indigo gradients, or decorative gradient blobs
- [ ] All-Inter font stacks
- [ ] Emoji as UI icons or bullets (use Lucide / SVG or type)
- [ ] Generic 3-column AI feature-card grids
- [ ] Pill CTAs or heavy rounding on public cards and buttons
- [ ] Generic stock photography
- [ ] Fake testimonials, fake inquiries, fake viewer counts, or invented metrics
- [ ] Hardcoded palette hex when a token exists

**Current inconsistency:** `AIChatBox.tsx` still uses purple/indigo gradient chips and `rounded-full` actions. `server/seo.ts` still emits Review JSON-LD with named reviewers. New pages do not copy those patterns.

---

## 10. File map

| File | Role |
|---|---|
| `client/src/index.css` | Tokens, fonts, runway keyframes |
| `client/src/home-premium.css` | Homepage layout, gold accent, cleanup type sizes |
| `client/src/inner-pages.css` | Inner page type and `.btn-*` |
| `client/src/booking-picker.css` | Booking picker |
| `client/src/motion.css` | Shared UI motion and `data-motion=off` |
| `client/src/lib/motionPolicy.ts` | Reduced motion and low-end gate |
| `shared/shopConfig.ts` | `SHOP_NAP` |
| `client/src/components/home/DriveHero.tsx` | Night-drive hero and chapter headlines |
| `client/src/cineMotion.ts` | Lazy cinematic rail, showroom push-in, statement, featured wipe |
| `client/src/components/home/WalkInShowroom.tsx` | Homepage walk-in showroom |
| `client/src/components/home/HomeVehicleCard.tsx` | Homepage stock card |
| `client/src/components/StickyBookingBar.tsx` | Phone sticky bar |
| `client/src/components/BookingPicker.tsx` | 預約看車 |

When you change a token or a public component, update this file in the same change.
