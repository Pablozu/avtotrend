# AvtoTrend Telegram Mini App Store

Production-ready ecommerce Telegram Mini App (Next.js 14 + Express + PostgreSQL).

## Requirements
- Node.js 20+
- PostgreSQL

## Environment variables
Create `.env` in the project root:

```bash
DATABASE_URL="postgresql://user:password@localhost:5432/avtotrend?schema=public"
TELEGRAM_BOT_TOKEN="123456:ABCDEF..."
TELEGRAM_CHAT_ID="123456789"
NEXT_PUBLIC_API_BASE_URL="http://localhost:4000"
```

## Run locally
```bash
npm install
npm run db:generate
npm run db:migrate
npm run db:seed

npm run dev
```

This starts:
- Frontend: `http://localhost:3000`
- Backend: `http://localhost:4000`

