# Primer

**Active project:** 崑家汽車 public inner-page restyle. Homepage warm-paper showroom from PR #123 is now carried onto customer-facing inner pages. Do not merge or deploy until the owner says 上線.

**Done this session:**
- Shared `PublicPageShell` / `PublicMasthead` and `inner-pages.css` give inner pages the same paper canvas, charcoal type, bronze-gold prices, and LINE-only green CTAs.
- `/vehicle/:id` uses the car title as `<h1>`, gallery, gold price, hairline specs, LINE inquiry, and `0936-812-818`.
- `/about`, `/faq`, `/book-visit`, `/media`, `/blog`, brand/price/area, loan, valuation, guarantee, chat, and 404 pages use the same header and footer.
- Phone `0936-812-818` and hours `每日 09:30–20:00` stay consistent. No fake ratings or counters.

**Next step:** Owner reviews the inner-page PR. Deploy only after 上線.

**Blockers:** None for review.

**Key knowledge:**
- Address 高雄市三民區大順二路269號. Hours 每日 09:30–20:00. Phone 0936-812-818. LINE https://page.line.me/825oftez.
- Production vehicle 2 is a sold Mazda CX-30; in-stock conversion layout was also checked on Tucson id 30.
- `index.css` wins if DESIGN.md disagrees. Gold `#8A682E` is the AA bronze on paper. LINE buttons use white text as the owner requested.
- Admin routes stay on their existing layout. Do not touch `server/` or Railway settings.
