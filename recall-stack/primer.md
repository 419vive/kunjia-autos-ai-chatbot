# Primer

**Active project:** Desktop homepage stock phone glide on `cursor/phone-glide-line-3ab3`. Do not merge or deploy until the owner asks.

**Done this session:**
- Added a desktop-only CSS phone that glides over `#stock` while scrolling.
- Phone screen shows the exact homepage 「LINE 詢問這台」 prefill for the current in-stock car.
- Caption 「按一下，就用 LINE 問這台」. Clicking the phone opens the same LINE URL as that card.
- Skips sold/reserved cards. Avoids covering prices, photo key areas, and LINE/detail buttons.
- Hides the phone when the selected in-stock card is offscreen or the focus line is over a sold gap.
- Placement uses the rendered 188×336 overlay, including the caption gap. In-place status and text updates repaint the phone.
- Keyboard tab order stays on the card buttons (`tabindex=-1` on the phone).
- Phones, touch, reduced motion, and `data-motion=off` render nothing extra. Chunk is dynamic-imported.

**Next step:** Owner reviews the phone-glide PR. Do not merge or deploy unless asked. Do not merge PRs #115 or #120.

**Blockers:** Full `npm test` still has pre-existing failures (LINE secrets, some DB/intent tests). Local preview uses a seeded MariaDB copy of production listings. This VM reports `hardwareConcurrency` 4, so motion stays off unless that value is overridden.

**Key knowledge:**
- Address 高雄市三民區大順二路269號. Hours 每日 09:30–20:00. Phone 0936-812-818. LINE https://page.line.me/825oftez.
- Production URL stays `https://claude-code-remote-production.up.railway.app`. Do not add a custom domain.
- Homepage LINE prefill: `我想了解這台 ${brand} ${model} ${modelYear}年款 ${price}` in `client/src/lib/homeLineInquiry.ts`.
- Phone glide gate: `(pointer: fine) and (min-width: 1024px)`, not reduced motion, `html[data-motion=on]`.
- Desktop effects gate: `matchMedia('(pointer: fine) and (min-width: 1024px)')` then `import('./desktopEffects')`.
- Motion stays off when `html[data-motion=off]`, reduced motion, `hardwareConcurrency<=4`, or saveData.
- LINE green is reserved for LINE CTAs. Warm-paper tokens stay in `index.css`.
