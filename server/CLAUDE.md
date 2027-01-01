## Server (Backend)

- Customer-facing HTML and copy follow [`../kun-auto-chatbot/DESIGN.md`](../kun-auto-chatbot/DESIGN.md)
- Express + tRPC + TypeScript
- MySQL + Drizzle ORM
- LINE Messaging API webhook at /webhook
- Google Gemini LLM via OpenAI-compatible endpoint
- 8891.com.tw vehicle inventory sync
- Vehicle detection service with Map-based index
- 2-min TTL cache on getAllVehicles()
- AES-256-GCM PII encryption
