# Primer

**Active project:** Newest-stock carousel and car-cover reveal on `cursor/car-cover-carousel-5ad2`. Do not merge or deploy until the owner asks.

**Done this session:**
- 「庫存裡最新的 N 台」 is a native scroll-snap carousel with peek, 「左右滑看更多」, and an aria-live caption.
- Desktop drag-to-scroll and 上一台／下一台. Centered card lifts; desktop chunk adds ±4deg rotateY.
- Newest car has a charcoal fabric cover. Horizontal drag peels it; 「直接看車」 uncovers at once. 35% threshold, 400ms finish, sessionStorage remember.
- Reveal/carousel JS loads only when `#featured` is near the viewport. Motion off shows cars uncovered.
- Closed mobile nav drawer stays off-screen under reduced motion.

**Next step:** Owner reviews the PR screenshots. Do not merge or deploy unless asked.

**Blockers:** Full `npm test` still has pre-existing failures (LINE secrets, some DB/intent tests). Local preview uses dummy DB; screenshots proxied live `vehicle.list`. This VM reports `hardwareConcurrency` 4, so motion stays off unless that value is overridden.

**Key knowledge:**
- Address 高雄市三民區大順二路269號. Hours 每日 09:30–20:00. Phone 0936-812-818. LINE https://page.line.me/825oftez.
- Production URL stays `https://claude-code-remote-production.up.railway.app`. Do not add a custom domain.
- Desktop effects gate: `matchMedia('(pointer: fine) and (min-width: 1024px)')` then `import('./desktopEffects')`.
- Featured stock chunk: `import('./featuredStock')` when `#featured` nears the viewport.
- Motion stays off when `html[data-motion=off]`, reduced motion, `hardwareConcurrency<=4`, or saveData.
- Gold accent selectors: `.accent-pop-keyword`, `.accent-pop-label`, `#featured::after`, entrance `.btn.secondary` inset outline.
- LINE green is reserved for LINE CTAs. Cover monogram uses bronze `--gold` (`#8A682E`), not `#FFC233`.
