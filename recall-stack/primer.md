# Primer

**Active project:** 崑家汽車 homepage cleanup on `cursor/homepage-unslop-cleanup-0c01`. Do not merge or deploy until the owner asks.

**Done this session:**
- Applied the approved homepage cleanup from the unslop change-list: removed FEATURED / STOCK LIST kickers and decorative rules; mobile and desktop CSS follow `after.css`.
- Fixed mobile walk-in tab taps so they scroll `.home-stage`. Desktop still uses window scroll. Reduced motion still skips programmatic scroll.
- Mobile sticky walk-in stage sits below the 56px header after that scroll, so the 近看車輛 card stays readable.

**Next step:** Owner reviews the homepage cleanup PR. Do not merge or deploy unless asked.

**Blockers:** Full `npm test` still has pre-existing failures (LINE secrets, some DB/intent tests) unrelated to the homepage. Local preview used a seeded MariaDB.

**Key knowledge:**
- Address 高雄市三民區大順二路269號. Hours 每日 09:30–20:00. Phone 0936-812-818. LINE https://page.line.me/825oftez.
- Production URL stays `https://claude-code-remote-production.up.railway.app`. Do not add a custom domain.
- Homepage client code is `kun-auto-chatbot/client/src/`. Walk-in tabs live in `components/home/WalkInShowroom.tsx`.
- LINE card/walk hrefs stay `https://page.line.me/825oftez?openQrCodeReader=false&msg=` plus `我想了解這台 {brand} {model} {year}年款 {price}`.
- Warm-paper tokens stay in `index.css`. LINE green is reserved for LINE CTAs; the approved cleanup uses `#06C755` with dark `#1A1917` text on those LINE buttons.
