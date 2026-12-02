# Deploying Dhakaiya Smoke as a New Project on Vercel

This repository is a complete full-stack **React + Vite + Express Serverless API + PostgreSQL (Drizzle ORM)** project ready for Vercel.

## 1. Extract & Push to GitHub
```bash
unzip dhakaiya-smoke-web-code.zip -d dhakaiya-smoke
cd dhakaiya-smoke
git init
git add .
git commit -m "Initial commit: Dhakaiya Smoke full-stack store"
git branch -M main
git remote add origin https://github.com/<your-username>/dhakaiya-smoke.git
git push -u origin main
```

## 2. Create a PostgreSQL Database (Supabase Postgres, Neon, or Cloud SQL)
Copy your database host, port, database name, username, and password from your PostgreSQL provider.

> If you use **Supabase**, go to **Connect -> Session Pooler** (IPv4 compatible with Vercel) and copy the host, port (`5432`), database (`postgres`), user, and password, and set `SQL_SSL=true`.

## 3. Push the Database Tables (One-Time Setup)
Create a local `.env` file (based on `.env.example`) with your PostgreSQL values, then run:
```bash
npm install
npm run db:push
```
This creates all 9 tables (`storefront_config`, `products`, `users`, `orders`, `coupons`, `reviews`, `customers`, `pos_sales`, `stock_movements`).

## 4. Import into Vercel
1. Go to [vercel.com/new](https://vercel.com/new) and import your GitHub repository.
2. Vercel auto-detects `vercel.json` (`framework: vite`, `buildCommand: npm run build`, `outputDirectory: dist`, and `/api/*` serverless function at `api/index.ts`).
3. Add these **Environment Variables** in Vercel Project Settings:
   - `SQL_HOST`
   - `SQL_PORT` (e.g. `5432`)
   - `SQL_DB_NAME` (e.g. `postgres`)
   - `SQL_USER`
   - `SQL_PASSWORD`
   - `SQL_SSL` (`true` for Supabase/Neon/external TLS Postgres)
4. Click **Deploy**.

## 5. Authorize Your Vercel Domain for Google Sign-In
1. Open [Firebase Console](https://console.firebase.google.com/) -> Project `thinking-automata-k1ttq` -> **Authentication -> Settings -> Authorized domains**.
2. Add your new Vercel domain (e.g. `your-app.vercel.app` and any custom domain).
3. Visit your live Vercel site, open **Owner Studio**, sign in with Google (`mahimsarwar14@gmail.com`), and click **Publish All Live** once so every visitor immediately sees your cloud-synced storefront and products.
