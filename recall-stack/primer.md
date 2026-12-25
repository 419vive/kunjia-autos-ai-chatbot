# Primer

**Active project:** 崑家汽車 public inner-page restyle, merged onto main after the homepage full-bleed hero (#125). Do not merge or deploy until the owner says 上線.

**Done this session:**
- Homepage on main now uses a thin sticky bar and full-bleed listing photo. Those homepage selectors are scoped under `.home-stage` so they do not restyle inner pages.
- This branch carries the warm-paper showroom onto public inner pages with `PublicPageShell` and `inner-pages.css`.
- `/vehicle/:id` uses the car title as `<h1>`, gallery, gold price, hairline specs, LINE inquiry, and `0936-812-818`. Sold and reserved cars do not offer a booking for that vehicle.
- `/about`, `/faq`, `/book-visit`, `/media`, `/blog`, brand/price/area, loan, valuation, guarantee, chat, and 404 share the inner-page header and footer.
- Phone `0936-812-818` and hours `每日 09:30–20:00` stay consistent. No fake ratings or counters.

**Next step:** Owner reviews PR #124. Deploy only after 上線.

**Blockers:** None for review.

**Key knowledge:**
- Address 高雄市三民區大順二路269號. Hours 每日 09:30–20:00. Phone 0936-812-818. LINE https://page.line.me/825oftez.
- Production vehicle 2 is a sold Mazda CX-30; in-stock conversion layout was also checked on Tucson id 30.
- Live inventory is the 8891 list. Tucson cover stays listing photo 7.
- Live service is inspiring-exploration. skillful-luck is not the live site. Do not change Railway settings.
- `index.css` wins if DESIGN.md disagrees. Gold `#8A682E` is the AA bronze on paper. LINE buttons use white text as the owner requested.
- Admin routes stay on their existing layout. Do not touch `server/` or Railway settings.
