# Primer

**Active project:** Niche web effects on `cursor/niche-web-effects-7c41`. Do not merge or deploy until the owner asks.

**Done this session:**
- FLIP on homepage 在售車輛 sort/filter, transform only, ~300ms.
- Desktop magnetic LINE buttons and curtain footer, loaded only for fine pointer and width >= 1024px.
- Curtain footer writes 「崑家汽車」 once from brand-font outlines. Mobile and gated motion show the name static.
- Hover image reveal skipped: no text-only vehicle or model list.
- Walk-in photo stays uncovered at 390x560 and 390x844. Phone footer stays static.
- Rebased onto main, which already has the approved gold accent on four homepage marks.

**Next step:** Owner reviews the effects PR. Do not merge or deploy unless asked.

**Blockers:** Full `npm test` still has pre-existing failures (LINE secrets, some DB/intent tests). Local preview uses dummy DB; screenshots proxied live `vehicle.list`.

**Key knowledge:**
- Address 高雄市三民區大順二路269號. Hours 每日 09:30–20:00. Phone 0936-812-818. LINE https://page.line.me/825oftez.
- Production URL stays `https://claude-code-remote-production.up.railway.app`. Do not add a custom domain.
- Desktop effects gate: `matchMedia('(pointer: fine) and (min-width: 1024px)')` then `import('./desktopEffects')`.
- Motion stays off when `html[data-motion=off]`, reduced motion, `hardwareConcurrency<=4`, or saveData.
- Gold accent selectors: `.accent-pop-keyword`, `.accent-pop-label`, `#featured::after`, entrance `.btn.secondary` inset outline.
- LINE green is reserved for LINE CTAs. Warm-paper tokens stay in `index.css`.
