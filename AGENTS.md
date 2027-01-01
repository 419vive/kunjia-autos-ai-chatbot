# Agent instructions

This repo’s public site lives in `kun-auto-chatbot/`.

Before any UI, layout, copy, or new page work, read [`kun-auto-chatbot/DESIGN.md`](kun-auto-chatbot/DESIGN.md).

- Tokens live in `kun-auto-chatbot/client/src/index.css`. If `DESIGN.md` and the CSS disagree, the CSS wins — then update `DESIGN.md`.
- Shop name, address, hours, and phone come from `SHOP_NAP` in `kun-auto-chatbot/shared/shopConfig.ts`.
- The site stays on `https://claude-code-remote-production.up.railway.app`. Do not add a custom domain. Do not change Railway settings or environment variables unless asked.
- Do not merge unless the owner asks.

Also read root [`CLAUDE.md`](CLAUDE.md) for repo workflow.
