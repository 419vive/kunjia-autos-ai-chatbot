# Primer

**Active project:** Approved UI motion on `cursor/approved-ui-motion-85ab`. Do not merge or deploy until the owner asks.

**Done this session:**
- Favorite tap flies a photo copy into the floating heart, then pulses once. Vehicle pages mount the existing wishlist drawer so the fly-in has a target.
- Skipped the spinning stamp: car cards and the car page have no 第三方認證 / 認證 / 新到車 badge.
- Valuation, booking, and loan submit labels morph, then show a closing ring and check. Booking and loan forms stay locked after success. Reduced-motion valuation ends on 已完成. Form fields keep the focus ring and draw a gold underline.
- Motion stops for `prefers-reduced-motion`, `hardwareConcurrency <= 4`, and `saveData`. Walk-in layout files were not edited. Main now includes the walk-in photo clearance from PR #139.

**Next step:** Owner reviews the motion PR. Do not merge or deploy unless asked.

**Blockers:** Full `npm test` still has pre-existing failures (LINE secrets, some DB/intent tests). Local preview uses seeded MariaDB.

**Key knowledge:**
- Address 高雄市三民區大順二路269號. Hours 每日 09:30–20:00. Phone 0936-812-818. LINE https://page.line.me/825oftez.
- Production URL stays `https://claude-code-remote-production.up.railway.app`. Do not add a custom domain.
- Motion helpers: `client/src/lib/motionPolicy.ts`, `client/src/lib/favoriteFly.ts`, `client/src/motion.css`.
- Walk-in photo on phones sits below the info card and left of the floating heart/chat rail.
- LINE card/walk hrefs stay `https://page.line.me/825oftez?openQrCodeReader=false&msg=` plus `我想了解這台 {brand} {model} {year}年款 {price}`.
- Warm-paper tokens stay in `index.css`. LINE green is reserved for LINE CTAs.
