# WealthFlow (React + Vercel + Upstash Redis)

Full React (Vite + Tailwind CSS + Lucide) migration of WealthFlow using the **exact same Vercel serverless `/api` routes, session cookie (`wf_session`), and Redis key schema (`wf:user:{username}`, `wf:data:{username}`)** so your existing production database and data remain 100% intact.

## Local Development
```bash
npm install
npm run dev
```

## Production Build
```bash
npm run build
```

## Deploying to Your Existing Vercel Project
1. Keep the same Vercel project and Upstash Redis connection (`KV_REST_API_URL` / `KV_REST_API_TOKEN` or `UPSTASH_REDIS_REST_URL` / `UPSTASH_REDIS_REST_TOKEN`, plus `SESSION_SECRET`).
2. Either set **Root Directory** to `react` in Vercel Project Settings, or push the contents of this `react/` folder to your repo root.
3. Redeploy — all existing users, mutual fund entries, FD/RDs, expenses, and income records load straight from Redis untouched.
