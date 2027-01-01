# Primer

**Active project:** Niche landing effects on `cursor/niche-landing-effects-b170`, rebasing onto main `d62fcca`. Do not merge or deploy until the owner asks.

**Done this session:**
- Rebased onto the listing-photo gallery and the cinematic homepage chapters.
- `/vehicle/:id` keeps `VehiclePhotoGallery`. Desktop cover-flow stays off that gallery.
- Homepage keeps `CineRail`, chapter headlines, and lazy `cineMotion`.
- Phones still do not import `effects/boot` or `VehicleDesktopFx`.
- Homepage phone cuts stay: no hours pill and no duplicate nav-roll labels on phones.
- Entry JS is +898 bytes gzip and CSS is +315 bytes gzip versus `d62fcca`.
- Nine-run mobile medians versus `d62fcca`: `/` perf 39→40, LCP −24ms, TBT −83ms; `/vehicle/15` perf 48→49, LCP +6ms, TBT −11ms.

**Next step:** Owner review. Do not merge or deploy unless asked.

**Blockers:** Full `npm test` still has pre-existing failures. This VM reports `hardwareConcurrency` 4, so motion stays off unless that value is overridden. NAP is unconfirmed across platforms.

**Key knowledge:**
- Canonical design rules: `kun-auto-chatbot/DESIGN.md`. Tokens: `kun-auto-chatbot/client/src/index.css`. `#FFC233` is homepage-only.
- Gallery code: `client/src/components/VehiclePhotoGallery.tsx`, `client/src/vehicle-gallery.css`, `client/src/lib/vehicleGallery.ts`.
- Cinematic chapters: `client/src/cineMotion.ts`, `client/src/components/home/CineRail.tsx`, lazy `heroDriveScrub`.
- Cine gate: width >= 768, fine pointer, no reduced motion, no Save-Data.
- Desktop niche effects load only for `(pointer: fine) and (min-width: 1024px)`.
- Phone CSS hides `div.fx-seq`, not `html.fx-seq`.
- Homepage order is CineRail, DriveHero, WalkInShowroom, southern-dealer GSC answer, WelcomeBack, FeaturedAccordion, MobileCtaBand, desktop arrivals, filters, then `#stock`.
- Walk-in heading is `h2`. The night-drive hero owns the page `h1`.
- LINE green stays on LINE CTAs.
- Production URL stays `https://claude-code-remote-production.up.railway.app`.
- Main entry JS budget is +1 KB gzip versus the PR base.
- Dark cinematic surfaces are hero, showroom, and statement. The lower page stays warm paper.
