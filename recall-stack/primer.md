# Primer

**Active project:** Desktop assembly autoplay on `cursor/assembly-autoplay-9bf6`. Do not merge or deploy until the owner asks.

**Done this session:**
- First desktop visit plays the pinned assembly for 4.5s, then scrolls to the in-stock heading in 800ms.
- Stage bar follows 底盤 / 輪圈 / 車室 / 車身. 「看實車 ↓」 does the same scroll.
- Wheel, touch, key, pointer, or a divergent scroll cancels the auto-scroll. Scrolling back restores the old scrub.
- sessionStorage plays it once. Reduced motion, phones, and a visit that already reached the stock list skip it.
- Autoplay code is a desktop-only chunk. Mobile keeps the static picture and does not load that chunk.
- Blocked session storage still allows autoplay and the skip button. A hidden tab cancels the pending scroll and leaves the finished assembly until the next scroll. The landing target is recalculated during the 800ms scroll.

**Next step:** Owner reviews the autoplay PR. Do not merge or deploy unless asked.

**Blockers:** Full `npm test` still has the same 46 pre-existing failures as main (LINE secrets, some DB/intent tests). Local preview `vehicle.list` returned 0 cars, so the landing clip shows the stock heading and the empty state. This VM reports `hardwareConcurrency` 4, so captures override that value to 8.

**Key knowledge:**
- Address 高雄市三民區大順二路269號. Hours 每日 09:30–20:00. Phone 0936-812-818. LINE https://page.line.me/825oftez.
- Production URL stays `https://claude-code-remote-production.up.railway.app`. Do not add a custom domain.
- Assembly autoplay gate: desktop pointer, width >= 1024, `html[data-motion=on]`, pin visibility >= 0.6, first visit.
- Landing offset clears the sticky masthead and the sticky filter bar.
- LINE green is reserved for LINE CTAs. Warm-paper tokens stay in `index.css`.
