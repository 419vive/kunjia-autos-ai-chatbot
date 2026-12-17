# Primer

**Active project:** 崑家汽車 bright homepage. Review PR only. Do not merge or deploy until the owner says 上線.

**Done this session:**
- Live runway is on `https://claude-code-remote-production.up.railway.app` (main includes #118 and the type-check fix #116).
- New branch restyles the homepage: white header with 崑家汽車, phone 0936-812-818, LINE @825oftez, light runway, calmer inventory cards.
- Wide 8891 title cards (ratio ≥ 1.7) are skipped when a later real photo exists. Nothing is generated.
- Address and hours are unchanged: 高雄市三民區大順二路269號, 每日 9:30–20:00.

**Next step:** Owner reviews the before/after screenshots. Deploy only after 上線.

**Blockers:** None for review.

**Key knowledge:**
- Inventory: MySQL `vehicles`, `trpc.vehicle.list`. Do not point a local server at production `DATABASE_URL`.
- Do not invent prices, cars, or badges. LINE green `#06C755` is only for LINE buttons.
