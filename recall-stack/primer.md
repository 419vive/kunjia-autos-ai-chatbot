# Primer

**Active project:** Realistic homepage car-assembly on `cursor/realistic-car-assembly-9bf6`, branched from main `46785e8`. Do not merge or deploy until the owner asks.

**Done this session:**
- Replaced the plastic demo sedan with CC0 tevy Family Sedan LOD0 and Poly Haven Studio Small 01.
- Physical materials: deep green-black clearcoat paint, transmission glass, rubber tyres, alloy rims, brake discs, chrome, dark leather.
- Transparent renderer over `#F8F6F1`, ACES tone mapping, sRGB, soft contact shadow.
- Removed the inverted mirror reflection after review: it drew a pale wireframe under the car.
- Re-rendered mobile/reduced-motion fallback WebP/AVIF from the fixed 100% frame.
- Cancelled assembly mounts abort before creating a renderer, and later mounts wait for the previous canvas owner to finish.
- Kept headlines, 「展示動畫，實際車輛請看下方庫存」, buttons, and Scrolltide beats unchanged.
- CSP: `wasm-unsafe-eval` for Meshopt, `blob:` for embedded GLB textures.

**Next step:** Owner reviews PR #148 after the shadow fix. Do not merge or deploy unless asked.

**Blockers:** Full `npm test` still has pre-existing failures (LINE secrets, some DB/intent tests). Local preview uses dummy DB. This VM reports `hardwareConcurrency` 4, so motion stays off unless that value is overridden.

**Key knowledge:**
- Address 高雄市三民區大順二路269號. Hours 每日 09:30–20:00. Phone 0936-812-818. LINE https://page.line.me/825oftez.
- Production URL stays `https://claude-code-remote-production.up.railway.app`. Do not add a custom domain.
- Assembly gate: `(pointer: fine) and (min-width: 1024px)` plus `html[data-motion=on]`, WebGL, `hardwareConcurrency>4`, no saveData.
- Pin progress uses nav height from `.masthead`. Beats live in `client/src/lib/carAssembly.ts`.
- Demo model: tevy Family Sedan LOD0, CC0, plus Poly Haven `studio_small_01_1k.hdr`, documented in `client/public/models/LICENSE.txt`.
- GLB + HDRI = 2,739,640 bytes. Fallback WebP 7,600 bytes, AVIF 6,946 bytes.
- Desktop effects gate: `matchMedia('(pointer: fine) and (min-width: 1024px)')` then `import('./desktopEffects')`.
- Featured stock chunk: `import('./featuredStock')` when `#featured` nears the viewport.
- Motion stays off when `html[data-motion=off]`, reduced motion, `hardwareConcurrency<=4`, or saveData.
- Cover monogram uses bronze `--gold` (`#8A682E`), not `#FFC233`.
- LINE green is reserved for LINE CTAs. Warm-paper tokens stay in `index.css`. Active assembly step uses `--accent-pop`.
