# Primer

**Active project:** Approved homepage paper texture on `cursor/homepage-paper-texture-2027`. Do not merge or deploy until the owner asks.

**Done this session:**
- Ported approved 紙紋 CSS onto the entrance dark-green storefront wall and the 48px gap above 「先看這幾台」.
- Texture is inline SVG in `home-premium.css`. No new images, no animation, no glow.
- Vehicle close-up, car cards, prices, mileage, and LINE/phone buttons stay unchanged.
- Walk-in photo clearance from PR #139 still holds on 390x560 and 390x844.

**Next step:** Owner reviews the paper-texture PR. Do not merge or deploy unless asked.

**Blockers:** Full `npm test` still has pre-existing failures (LINE secrets, some DB/intent tests). Local preview uses dummy DB; screenshots proxied live `vehicle.list`.

**Key knowledge:**
- Address 高雄市三民區大順二路269號. Hours 每日 09:30–20:00. Phone 0936-812-818. LINE https://page.line.me/825oftez.
- Production URL stays `https://claude-code-remote-production.up.railway.app`. Do not add a custom domain.
- Paper texture selectors: `.home-stage .walk[data-step="entrance"] .facade::after` and `.home-stage #featured::before`.
- Walk-in photo on phones sits below the info card and left of the floating heart/chat rail.
- LINE card/walk hrefs stay `https://page.line.me/825oftez?openQrCodeReader=false&msg=` plus `我想了解這台 {brand} {model} {year}年款 {price}`.
- Warm-paper tokens stay in `index.css`. LINE green is reserved for LINE CTAs.
