# ORZU — Deployment Guide

## Prerequisites (you need these accounts — free tiers work)

| Service | Sign Up | What for | Cost |
|---------|---------|----------|------|
| **GitHub** | github.com | Host the code | Free |
| **Vercel** | vercel.com | Host the app (auto-deploy from GitHub) | Free tier |
| **Turso** | turso.tech | Production database (SQLite-compatible) | Free tier: 9GB |

## Step 1: Push code to GitHub

```bash
# Install Git from https://git-scm.com/download/win
# Then on your machine:

cd D:\AlBurujProjects\orzu-ecommerce
git init
git add -A
git commit -m "Initial commit: ORZU e-commerce"

# Create a NEW repo on https://github.com (click + → New repository)
# Name it "orzu-ecommerce" — do NOT add README/.gitignore (we have them)
git remote add origin https://github.com/YOUR_USERNAME/orzu-ecommerce.git
git branch -M main
git push -u origin main
```

## Step 2: Set up Turso (database)

```bash
# Install Turso CLI:
# Windows: npm install -g @libsql/cli
# Mac/Linux: curl -sSfL https://get.turso.sh | sh

# Login and create a database
turso auth login
turso db create orzu
turso db show orzu  # Copy the database URL

# Create an auth token
turso db tokens create orzu  # Copy this token
```

Keep the **URL** and **TOKEN** — you'll need them for Vercel.

## Step 3: Deploy to Vercel

1. Go to **https://vercel.com/new**
2. Import your GitHub repo (`orzu-ecommerce`)
3. In **"Environment Variables"**, add:

| Name | Value |
|------|-------|
| `AUTH_SECRET` | Run `openssl rand -hex 32` in terminal (or use: `your-random-64-char-hex-string`) |
| `TURSO_DATABASE_URL` | The Turso URL from Step 2 (e.g. `libsql://orzu-db.turso.io`) |
| `TURSO_AUTH_TOKEN` | The Turso token from Step 2 |

4. Click **Deploy** — Vercel will build and deploy automatically

## Step 4: Seed the production database

After deploy, run the seed script against your Turso database:

```bash
# Set the Turso env vars and run seed
set TURSO_DATABASE_URL=libsql://your-db.turso.io
set TURSO_AUTH_TOKEN=your-token
npx tsx scripts/seed.ts
```

## Step 5: Connect your domain (optional)

1. In Vercel Dashboard → Project → Settings → Domains
2. Add `orzu.pk` (or your domain)
3. Update your domain's DNS nameservers to Vercel's
4. Update `NEXTAUTH_URL` env var to your domain

## 🎉 Done! Your site is live.

### Estimated time: 30 minutes
### Cost: $0 (free tiers from Vercel + Turso)
