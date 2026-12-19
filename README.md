# ZENTROX — AI UGC & Creative Advertising Portfolio

Your complete, Vercel-ready **ZENTROX** portfolio website built with **React**, **TypeScript**, **Tailwind CSS**, and **Framer Motion**.

- **Brand Logo**: Custom transparent light & dark Z logo PNGs in `public/brand/`
- **Direct Email Contact Form**: Sends project briefs directly to **`zentrox0205@gmail.com`** via FormSubmit (no backend database needed for inquiries)
- **Portfolio Showcase**: Supports both `9:16` vertical and `16:9` horizontal videos with category filters, custom video player modal, and dedicated `/project/:id` pages
- **Two Ways to Manage Your Videos**:
  1. **Code Mode (Zero Setup — Works Immediately on Vercel)**: Edit `src/data/seedPortfolio.ts` and drop video/thumbnail files into `public/uploads/seed/`.
  2. **Admin Dashboard Mode (`/admin`)**: Run locally (`npm run dev`) with the Express server, OR connect **Supabase** for live cloud uploads on Vercel.

---

## Folder Structure (Where to Customize)

```text
e:\Project Template\
├── public/
│   ├── brand/                 # Your custom Z logo (light, dark, favicon)
│   └── uploads/seed/          # Portfolio MP4 videos & thumbnail images (bundled on Vercel!)
├── src/
│   ├── data/seedPortfolio.ts  # Easy code-only editing of videos & categories for Vercel
│   ├── components/
│   │   ├── Logo.tsx           # ZENTROX logo + wordmark
│   │   ├── Navbar.tsx         # Top navigation (Home, Work, Contact)
│   │   ├── Hero.tsx           # Hero headline & mixed 9:16 / 16:9 video showcase
│   │   ├── PortfolioSection.tsx # Category filters + masonry portfolio grid
│   │   ├── VideoCard.tsx      # Individual video card
│   │   ├── VideoPlayerModal.tsx # Custom video player modal
│   │   ├── ContactSection.tsx # Direct-to-email form → zentrox0205@gmail.com
│   │   └── Footer.tsx         # Footer links & social URLs
│   ├── pages/
│   │   ├── HomePage.tsx       # Main portfolio page (Hero → Work → Contact)
│   │   ├── ProjectDetailPage.tsx # Dedicated /project/:id page
│   │   └── AdminPage.tsx      # Video & category manager (/admin)
│   └── lib/api.ts             # Unified data layer (Supabase / local Express / static Vercel fallback)
├── vercel.json                # SPA rewrite rules for Vercel deployment
├── server/index.js            # Optional local Node/Express backend
└── supabase/schema.sql        # Optional Supabase Postgres + Storage + RLS schema
```

---

## Deploy to Vercel (Recommended — 2 Minutes)

1. Push this folder (`e:\Project Template`) to a new **GitHub** repository (note: `node_modules` and `dist` are already ignored by `.gitignore`).
2. Go to [vercel.com](https://vercel.com) → **Add New → Project** → import your GitHub repository.
3. Vercel automatically detects `vercel.json`:
   - **Framework Preset**: Vite
   - **Build Command**: `npm run build`
   - **Output Directory**: `dist`
4. Click **Deploy**. Your site, custom logo, portfolio videos, and `zentrox0205@gmail.com` email form are live!

> **One-time email activation**: After deploying (or testing locally), submit the contact form once. FormSubmit will email a one-time **Activate Form** link to `zentrox0205@gmail.com`. Click it once and every future submission goes straight to your inbox.

### Or Deploy via Vercel CLI
```bash
npm install -g vercel
vercel
```

---

## Run Locally

```bash
npm install
npm run dev
```

- **Website**: `http://localhost:5173`
- **Admin Dashboard**: `http://localhost:5173/admin` (default local login: `admin@zentrox.studio` / `zentrox-admin-2026`)

---

## Optional: Enable Live `/admin` Cloud Uploads on Vercel (Supabase)

1. Create a free project at [supabase.com](https://supabase.com).
2. Run [`supabase/schema.sql`](supabase/schema.sql) in **SQL Editor**.
3. Create an admin user in **Authentication → Users** and insert their UUID into `public.admin_users`.
4. Add these Environment Variables in **Vercel → Project Settings → Environment Variables**:
   ```env
   VITE_SUPABASE_URL=https://YOUR-PROJECT.supabase.co
   VITE_SUPABASE_ANON_KEY=YOUR-ANON-PUBLIC-KEY
   VITE_SUPABASE_BUCKET=portfolio-media
   ```
5. Redeploy. `/admin` will now upload videos directly to Supabase Storage.

---

## Quick Customizations
- **Change email, WhatsApp, or Instagram/LinkedIn links**: Edit `DEFAULT_SETTINGS` in `src/lib/api.ts` (or use `/admin → Settings & Budgets`).
- **Add/swap portfolio videos in code**: Edit `src/data/seedPortfolio.ts` and drop files into `public/uploads/seed/`.
- **Re-enable Services / Process / Why ZENTROX sections later**: Those components are still safely saved in `src/components/` (`ServicesSection.tsx`, `WhyZentroxSection.tsx`, `ProcessSection.tsx`, `CollaborationSection.tsx`) and can be imported back into `src/pages/HomePage.tsx` anytime.
