# Primer

**Active project:** 崑家汽車 walk-in 「近看車輛」 photo clearance on `cursor/walkin-vehicle-photo-clear-7cc1`. Do not merge or deploy until the owner asks.

**Done this session:**
- Reserved header, walkbar, booking bar, and safe-area space on phones so the car photo is no longer covered.
- Sized the mobile photo with `svh` and `object-fit: contain`, below the info card and left of the floating heart/chat buttons.
- Kept desktop walk-in layout and PR #138 tab switching/scrolling.

**Next step:** Owner reviews the walk-in photo PR. Do not merge or deploy unless asked.

**Blockers:** Full `npm test` still has pre-existing failures (LINE secrets, some DB/intent tests) unrelated to the homepage. Local preview used a seeded MariaDB.

**Key knowledge:**
- Address 高雄市三民區大順二路269號. Hours 每日 09:30–20:00. Phone 0936-812-818. LINE https://page.line.me/825oftez.
- Production URL stays `https://claude-code-remote-production.up.railway.app`. Do not add a custom domain.
- Homepage client code is `kun-auto-chatbot/client/src/`. Walk-in tabs live in `components/home/WalkInShowroom.tsx`.
- LINE card/walk hrefs stay `https://page.line.me/825oftez?openQrCodeReader=false&msg=` plus `我想了解這台 {brand} {model} {year}年款 {price}`.
- Warm-paper tokens stay in `index.css`. LINE green is reserved for LINE CTAs; the approved cleanup uses `#06C755` with dark `#1A1917` text on those LINE buttons.
