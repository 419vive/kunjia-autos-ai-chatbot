# Primer

**Active project:** Vehicle listing-photo gallery on `cursor/vehicle-photo-gallery-17f0`, rebased onto main `2441969`. Draft PR only. Do not merge or deploy unless the owner asks. Do not merge #115 or #120. Do not change Railway settings or env vars.

**Done this session:**
- `/vehicle/:id` now shows that car's real 8891 listing photos in a full-width gallery: swipe, arrows, thumbnails, counter, 400ms crossfade.
- First photo is eager with `fetchpriority=high`. Other photos stay lazy. Thumbnails wait until the first photo loads and the thread is idle.
- Vehicle HTML preloads that car's first listing photo and drops homepage hero image preloads.
- Kept listing facts, 已售出/新到車 labels, 「LINE 詢問這台車」 via `homeLineInquiryUrl`, and 預約看車.
- Lighthouse mobile versus latest main stayed inside the budget. Vehicle LCP improved.

**Next step:** Owner reviews the draft PR. Do not merge or deploy unless asked.

**Blockers:** NAP is unconfirmed across platforms. Full `npm test` still has pre-existing failures. Local dummy DB cannot render `/vehicle/:id`, so preview uses production HTML/API with local assets. 8891 photos have no smaller srcset variants.

**Key knowledge:**
- Canonical design rules: `kun-auto-chatbot/DESIGN.md`. Tokens: `kun-auto-chatbot/client/src/index.css`. `#FFC233` is homepage-only.
- Gallery code: `client/src/components/VehiclePhotoGallery.tsx`, `client/src/vehicle-gallery.css`, `client/src/lib/vehicleGallery.ts`.
- Vehicle SEO preload rewrite: `server/seo.ts`.
- LINE helper: `client/src/lib/homeLineInquiry.ts`.
- Production URL stays `https://claude-code-remote-production.up.railway.app`.
- Main entry JS budget is +1 KB gzip versus the PR base. Gallery stays in the vehicle route chunk.
- The homepage 3D car assembly is removed. Do not re-add it.
