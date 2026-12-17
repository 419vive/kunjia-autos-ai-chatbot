# Primer

**Active project:** 崑家汽車 homepage 展車跑道 (review PR only, not deployed).

**Done this session:**
- Confirmed the live site is `https://claude-code-remote-production.up.railway.app` (this repo).
- Public `vehicle.list` returned 8 in-stock cars. LINE is `@825oftez` (`SHOP_LINE_ID`).
- Runway reads that same list, newest first, max 8. No placeholder cars.
- Photos stay the 8891 listing shots, with a CSS showroom floor and a desktop lens that uses the car's second listing photo only when one exists.
- Arrow presses lock for 800ms so autoplay cannot skip a car. On a phone the LINE button sits above the points so it clears the booking bar.
- The flipped floor photo is gone. The stage is a soft spotlight only. On a phone the chat button and heart sit on the photo, and the price stays visible. The lens prefers an interior URL only when the listing already marks one; these 8891 URLs are unlabeled, so it stays on the next real photo.

**Next step:** Owner reviews the PR. Do not merge or deploy until they say so. They do not need to type car data; the 8891 sync already feeds the runway. A transparent side PNG is optional via `RUNWAY_CUTOUTS`.

**Blockers:** None for review. Background removal is not automatic because listing photos include the garage and neighboring cars.

**Key knowledge:**
- Inventory: MySQL `vehicles`, sync `server/sync8891.ts` shop `1726`, query `db.getAllVehicles` / `trpc.vehicle.list`.
- Do not point a local server at production `DATABASE_URL` — startup runs `sync8891()`, which writes.
- Do not invent prices or cars. Empty inventory stays empty.
