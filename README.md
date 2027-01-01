# WealthFlow — Deploy to Vercel (Private Login + Cloud Database)

This project is a zero-dependency full-stack web app for Vercel with:
- Private **Name / Username / Password** authentication (`scrypt` password hashing + `HttpOnly` signed session cookies)
- Per-user cloud persistence via **Upstash Redis** (free tier on Vercel Storage)
- Server-side **Live AMFI NAV proxy** (`/api/nav`) for your 5 Zerodha Coin Direct Growth mutual funds (`145137`, `120403`, `118955`, `119800`, `118632`)
- Auto-accruing **FD / RD**, **Expenses**, and **Monthly Savings** tracking

## 3-Step Vercel Deployment

### 1. Push to GitHub (or use Vercel CLI)
Unzip `wealthflow-vercel.zip` and either:
- Upload the folder to a private GitHub repository and import it in [vercel.com/new](https://vercel.com/new), **or**
- Run `npx vercel` inside the unzipped folder.

### 2. Connect Free Database in Vercel (2 clicks)
1. Open your project in the **Vercel Dashboard**.
2. Go to **Storage** → **Create Database** → choose **Upstash Redis** (Free tier) and connect it to your project.
   - Vercel automatically injects `KV_REST_API_URL` and `KV_REST_API_TOKEN` (or `UPSTASH_REDIS_REST_URL` and `UPSTASH_REDIS_REST_TOKEN`).
3. *(Recommended)* Go to **Settings → Environment Variables** and add `SESSION_SECRET` set to any long random string.

### 3. Redeploy & Create Your Account
1. Trigger a **Redeploy** from the Vercel Deployments tab so the new environment variables take effect.
2. Open your live `.vercel.app` URL, click **Create Account**, enter your **Name**, **Username**, and **Password**, and start adding your Coin units, FD/RDs, and expenses. Your data is private to your login and syncs automatically across your phone and laptop.
