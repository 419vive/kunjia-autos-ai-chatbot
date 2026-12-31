# Primer

**Active project:** GSC long-question answers on `cursor/gsc-long-question-answers-8748`. Do not merge or deploy until the owner asks.

**Done this session:**
- Added short top-of-page answers for five Search Console questions on `/loan-calculator`, `/blog/used-car-inspection-cost`, and `/`.
- Extended existing FAQ lists and FAQPage JSON-LD; crawler HTML includes the same answers.
- Used only loan terms and inspection prices already in the repo. No Goo price was invented.

**Next step:** Owner reviews the GSC answer PR. Do not merge or deploy unless asked.

**Blockers:** Full `npm test` still has pre-existing failures (LINE secrets, some DB/intent tests). Local preview uses seeded MariaDB.

**Key knowledge:**
- Address 高雄市三民區大順二路269號. Hours 每日 09:30–20:00. Phone 0936-812-818. LINE https://page.line.me/825oftez.
- Production URL stays `https://claude-code-remote-production.up.railway.app`. Do not add a custom domain.
- Shared copy lives in `kun-auto-chatbot/shared/rankingAttackSeo.ts`.
- LINE card/walk hrefs stay `https://page.line.me/825oftez?openQrCodeReader=false&msg=` plus `我想了解這台 {brand} {model} {year}年款 {price}`.
- Warm-paper tokens stay in `index.css`. LINE green is reserved for LINE CTAs.
