# Primer

**Active project:** Desktop homepage car-assembly section on `cursor/car-scroll-assembly-9bf6`. Do not merge or deploy until the owner asks.

**Done this session:**
- Added `#car-assembly` after the walk-in hero and before the stock list.
- Desktop sticky 250svh scene: scroll progress drives 底盤 → 輪圈 → 車室 → 車身, with hold windows so each headline stays readable.
- Three.js and CC0 `demo-sedan.glb` load only near the viewport, and only for fine pointer, width >= 1024px, motion on, WebGL, and stronger devices.
- Phones, reduced motion, and weak devices keep a static assembled picture. No Three.js or GLB on those paths.
- Checkpoint QA at 0/25/50/75/100% on 1440x900 and 390x844.
- Merged main, which now has the newest-stock carousel and car-cover reveal from PR #145.
- Review fixes: per-part material clones, static fallback is not pinned, reduced-motion recheck, unknown cores fail closed, chunk/observer errors keep the homepage.

**Next step:** Owner reviews the car-assembly PR. Do not merge or deploy unless asked.

**Blockers:** Full `npm test` still has pre-existing failures (LINE secrets, some DB/intent tests). Local preview uses dummy DB. This VM reports `hardwareConcurrency` 4, so motion stays off unless that value is overridden.

**Key knowledge:**
- Address 高雄市三民區大順二路269號. Hours 每日 09:30–20:00. Phone 0936-812-818. LINE https://page.line.me/825oftez.
- Production URL stays `https://claude-code-remote-production.up.railway.app`. Do not add a custom domain.
- Assembly gate: `(pointer: fine) and (min-width: 1024px)` plus `html[data-motion=on]`, WebGL, `hardwareConcurrency>4`, no saveData.
- Pin progress uses nav height from `.masthead`. Beats live in `client/src/lib/carAssembly.ts`.
- Demo model: Open Cars `sedan18.glb`, CC0, documented in `client/public/models/LICENSE.txt`.
- Desktop effects gate: `matchMedia('(pointer: fine) and (min-width: 1024px)')` then `import('./desktopEffects')`.
- Featured stock chunk: `import('./featuredStock')` when `#featured` nears the viewport.
- Motion stays off when `html[data-motion=off]`, reduced motion, `hardwareConcurrency<=4`, or saveData.
- Cover monogram uses bronze `--gold` (`#8A682E`), not `#FFC233`.
- `.featured-track` is `position: relative`. Card side margins center the first and last cards; percentage padding on the track shrinks flex-basis and must stay off.
- LINE green is reserved for LINE CTAs. Warm-paper tokens stay in `index.css`. Active assembly step uses `--accent-pop`.
