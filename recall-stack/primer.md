# Primer

**Active project:** GSC long-question answers on `cursor/gsc-long-question-answers-8748`. Latest main is merged in. Do not merge or deploy unless the owner asks.

**Done this session:**
- Merged main through `912d902` (#156 assembly removal, #151 mobile scroll effects) into the GSC answers branch.
- Kept booking picker, Kaohsiung GEO page, `SHOP_NAP`, `DESIGN.md`, and the mobile CTA band.
- Kept the five Search Console answers, FAQs, and FAQPage JSON-LD.
- Southern-dealer copy reads store name, address, hours, and phone from `SHOP_NAP`.
- Homepage answer sits after the walk-in showroom. The 3D assembly stays removed.
- Typecheck, build, and smoke passed. Entry JS is +364 B gzip versus main `912d902`.

**Next step:** Push the resolved branch, wait for GitHub CI `Build, typecheck, and smoke`. Do not merge unless asked.

**Blockers:** Full `npm test` still has pre-existing failures (LINE secrets, some DB/intent tests).

**Key knowledge:**
- Canonical design rules: `kun-auto-chatbot/DESIGN.md`. Tokens: `kun-auto-chatbot/client/src/index.css`.
- Canonical NAP: `kun-auto-chatbot/shared/shopConfig.ts` `SHOP_NAP`. Published values stay 0936-812-818 and 每日 09:30–20:00.
- Founding year 1986, years in business, and third-party certification on existing copy are confirmed and may stay.
- Production URL stays `https://claude-code-remote-production.up.railway.app`. Do not add a custom domain.
- Shared GSC copy lives in `kun-auto-chatbot/shared/rankingAttackSeo.ts`. Homepage answer lives in `shared/southernDealerSeo.ts`.
- The homepage 3D car assembly is removed. Do not re-add `CarAssemblySection`, `assemblyAutoplay`, or Three.js assets.
- Homepage scroller on phones is `.home-stage`, not `window`.
- LINE green is reserved for LINE elements. Warm-paper tokens stay in `index.css`. Homepage gold accent is `#FFC233`.
- Main entry JS budget is + ≤ 1 KB gzip versus main.
