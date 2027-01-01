# Primer

**Active project:** Approved homepage gold accent on `cursor/homepage-gold-accent-06d2`. Do not merge or deploy until the owner asks.

**Done this session:**
- Ported approved 金黃 `#FFC233` onto four homepage marks: 「實車」, 「庫存裡最新的 N 台」, the hero-to-stock divider, and the outline of 「看全部 N 台在售車」.
- Tokens live on `.home-stage`: `--accent-pop`, `--accent-pop-ink` (`#8A5300`, unused this pass), `--accent-pop-on`.
- Paper texture from PR #142 and motion from PR #140 stay intact.
- Prices, mileage, car photos, LINE, and phone buttons stay unchanged.
- Walk-in photo clearance from PR #139 still holds on 390x560 and 390x844.

**Next step:** Owner reviews the gold-accent PR. Do not merge or deploy unless asked.

**Blockers:** Full `npm test` still has pre-existing failures (LINE secrets, some DB/intent tests). Local preview uses dummy DB; screenshots proxied live `vehicle.list`.

**Key knowledge:**
- Address 高雄市三民區大順二路269號. Hours 每日 09:30–20:00. Phone 0936-812-818. LINE https://page.line.me/825oftez.
- Production URL stays `https://claude-code-remote-production.up.railway.app`. Do not add a custom domain.
- Gold accent selectors: `.accent-pop-keyword`, `.accent-pop-label`, `#featured::after`, entrance `.btn.secondary` inset outline.
- Paper texture selectors: `.home-stage .walk[data-step="entrance"] .facade::after` and `.home-stage #featured::before`.
- Walk-in photo on phones sits below the info card and left of the floating heart/chat rail.
- LINE card/walk hrefs stay `https://page.line.me/825oftez?openQrCodeReader=false&msg=` plus `我想了解這台 {brand} {model} {year}年款 {price}`.
- Warm-paper tokens stay in `index.css`. LINE green is reserved for LINE CTAs.
