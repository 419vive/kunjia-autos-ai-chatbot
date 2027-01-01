# Primer

**Active project:** Design rules document on `cursor/design-rules-doc-e82a`. Draft PR only. Do not merge or deploy unless the owner asks.

**Done this session:**
- Added `kun-auto-chatbot/DESIGN.md` from live tokens, CSS, cards, motion, booking picker, and `SHOP_NAP`.
- Pointed `docs/DESIGN.md`, `AGENTS.md` (repo root and app), root `CLAUDE.md`, `client/CLAUDE.md`, and `server/CLAUDE.md` at that file.
- Recorded current inconsistencies instead of silently choosing a side.

**Next step:** Owner reviews the draft design-rules PR. Do not merge or deploy unless asked.

**Blockers:** NAP is unconfirmed across platforms. Full `npm test` still has pre-existing failures (LINE secrets, some DB/intent tests).

**Key knowledge:**
- Canonical design rules: `kun-auto-chatbot/DESIGN.md`. Tokens: `kun-auto-chatbot/client/src/index.css`.
- Canonical NAP: `kun-auto-chatbot/shared/shopConfig.ts` `SHOP_NAP`. Published values stay 0936-812-818 and 每日 09:30–20:00 until the owner confirms.
- Production URL stays `https://claude-code-remote-production.up.railway.app`. Do not add a custom domain.
- LINE green is reserved for LINE elements. Warm-paper tokens stay in `index.css`. Homepage gold accent is `#FFC233`.
- Motion stays off when `html[data-motion=off]`, reduced motion, `hardwareConcurrency<=4`, or saveData.
