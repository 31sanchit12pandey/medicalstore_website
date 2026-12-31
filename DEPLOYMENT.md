# Production Deployment & Client Handover Guide

This guide covers deploying the UPFSDA-ready public medical store website to a production domain with PostgreSQL, HTTPS, Google Search Console indexing, and owner handover.

---

## 1. Environment Variables (`.env`)

Copy `.env.example` to your hosting provider's environment settings and configure every required secret:

| Variable | Required | Notes |
| --- | --- | --- |
| `DATABASE_URL` | Yes | Production PostgreSQL connection string (e.g. Neon, Supabase, AWS RDS, or managed Postgres with SSL). |
| `AUTH_SECRET` | Yes | Strong random secret (at least 32 chars): `openssl rand -base64 32`. |
| `ADMIN_EMAIL` | Initial seed | Owner's login email address. |
| `ADMIN_NAME` | Initial seed | Owner's display name for audit logs. |
| `ADMIN_PASSWORD` | Initial seed | Strong initial password (change immediately via Admin → Update History → Change Password). |
| `NEXT_PUBLIC_SITE_URL` | Recommended | Real HTTPS domain, e.g. `https://www.yourpharmacy.in` (never `localhost`). |
| `CLOUDINARY_CLOUD_NAME` | Recommended | Enables persistent cloud CDN image uploads. |
| `CLOUDINARY_API_KEY` | Recommended | Cloudinary API key. |
| `CLOUDINARY_API_SECRET` | Recommended | Cloudinary API secret. |

> **Important:** On serverless/ephemeral hosting (such as Vercel or containers without persistent volumes), configure Cloudinary so uploaded pharmacist and store photos persist across deployments.

---

## 2. Database Migration & Initial Admin Setup

1. Provision a PostgreSQL 15+ database with automated daily snapshots enabled.
2. Push or deploy the Prisma schema against production:
   ```bash
   npx prisma generate
   npx prisma migrate deploy   # or: npx prisma db push (for initial schema setup)
   ```
3. Create the initial admin owner account:
   ```bash
   npm run db:seed
   ```
   - `prisma/seed.ts` is idempotent: it creates the initial `AdminUser` from `ADMIN_EMAIL` / `ADMIN_PASSWORD` and seeds Demo Mode sample data **only** if no profile or demo records exist yet.
4. Immediately log in at `https://yourdomain.in/admin/login` and change the owner password under **Update History → Change Owner Password**.

---

## 3. Hosting, Domain & HTTPS Configuration

### Option A: Netlify (Next.js Runtime + Cloud PostgreSQL)
1. Provision a cloud PostgreSQL database (for example **Neon** or **Supabase** — never `localhost` or `127.0.0.1`).
2. Push your code to GitHub/GitLab and import the site in Netlify. The repository includes [`netlify.toml`](./netlify.toml) (`NODE_VERSION = "22"`, `NPM_FLAGS = "--legacy-peer-deps"`, and `npx prisma generate && npm run build`) and `binaryTargets = ["native", "rhel-openssl-3.0.x"]` in [`prisma/schema.prisma`](./prisma/schema.prisma).
3. In **Netlify → Site configuration → Environment variables**, set:
   - `DATABASE_URL` (your Neon/Supabase Postgres connection string with `?sslmode=require`)
   - `AUTH_SECRET` (random 32+ character secret)
   - `NEXT_PUBLIC_SITE_URL` (your `https://...` Netlify or custom domain)
   - `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET` (required on Netlify for image uploads, since serverless functions have a read-only filesystem)
4. Push schema & seed your cloud database once from your local terminal (with `DATABASE_URL` set to the cloud URL):
   ```bash
   npx prisma db push
   npm run db:seed
   ```
5. Trigger a deploy in Netlify and verify `https://your-site.netlify.app/api/health`.

### Option B: Vercel / Managed Next.js Hosting
1. Connect the repository to your hosting provider.
2. Set Build Command: `npm run build` (`prisma generate && next build`).
3. Add all production environment variables.
4. Attach the pharmacy's custom domain (e.g., `www.yourpharmacy.in`), configure DNS `A` / `CNAME` records, and enforce **HTTPS / TLS** with automatic apex-to-www (or vice-versa) redirect.

### Option B: Docker / VPS (Nginx + Let's Encrypt)
1. Build and run using the included `Dockerfile`:
   ```bash
   docker build -t pharmacy-portal .
   docker run -d -p 3000:3000 --env-file .env --name pharmacy-portal pharmacy-portal
   ```
2. Terminate TLS in Nginx/Caddy with Let's Encrypt (`certbot`) and reverse-proxy `https://yourdomain.in` to `http://127.0.0.1:3000`.
3. Verify health endpoint: `GET https://yourdomain.in/api/health` returns `{"status":"ok","database":"connected"}`.

---

## 4. Client Handover Process (Demo Mode → Verified Live Mode)

**Never publish a client store while Demo Mode is active or with unverified fields.**

1. Sign in at `/admin/login`.
2. Go to **Pharmacy Profile → Demo Mode & Client Handover Controls** and click **Switch to Live Mode & Clear Demo Data**.
3. Collect and enter verified real store information from the pharmacy owner:
   - Official pharmacy name, logo, and actual storefront photograph.
   - Drug Licence Number, category (e.g., Form 20/21), licence holder name, licensed premises address, and verified validity dates. Check the verification confirmation boxes only after inspecting original documents.
   - Appointed Registered Pharmacist full name, UP State Pharmacy Council registration number, verified qualification, and **actual pharmacist photograph**.
   - Verified phone number, WhatsApp number, full address, pincode, and Google Maps link/embed URL.
   - Opening and closing hours (Monday–Sunday).
   - Medicine catalogue entries and click **Weekly Stock Update → Publish Stock Update Now**.
   - If the store is a hospital-attached/inpatient pharmacy subject to PTR/PTC disclosure, enable it under **Weekly Stock Update** rules; otherwise keep hospital PTR/PTC disabled.
4. Enter the real HTTPS domain in **QR Code & PDF → Save Production URL**, verify the QR code opens the live mobile site, and download the print-ready **Counter Poster PDF**.
5. Review the **Overview → UPFSDA & Launch Readiness Checklist** until all required checks pass and mark **Content approved for launch**.
6. Check the latest signed UPFSDA orders and applicable Drugs & Cosmetics Rules with the owner before public launch.

---

## 5. Google Search Console & Sitemap Submission

1. Open [Google Search Console](https://search.google.com/search-console) and add the pharmacy's production property (`https://yourdomain.in`).
2. Choose **HTML tag** verification, copy the `content="..."` token, paste it into **Admin → Content & SEO → Google Search Console Verification Code**, and save.
3. Click **Verify** in Google Search Console.
4. Open **Indexing → Sitemaps** in Search Console and submit:
   ```text
   https://yourdomain.in/sitemap.xml
   ```
5. Verify `/robots.txt` allows public pages and disallows `/admin` and `/api/`.
6. Optionally create a Google Business Profile matching the exact pharmacy name, address, phone number, and website URL.

---

## 6. Database Backup Procedure

Schedule automated daily backups using `pg_dump` (or your managed Postgres provider's point-in-time recovery):

```bash
pg_dump "$DATABASE_URL" --format=custom --file="backup-$(date +%Y%m%d).dump"
```

To restore into a fresh PostgreSQL instance:

```bash
pg_restore --clean --if-exists --dbname="$DATABASE_URL" backup-YYYYMMDD.dump
```

---

## 7. Pre-Launch Production Testing Checklist

- [ ] Homepage, `/medicines`, `/licence`, `/about`, `/contact`, `/privacy-policy`, `/terms` load with HTTP 200 over HTTPS.
- [ ] Mobile (Android & iOS viewport) and desktop navigation and tables render cleanly without horizontal overflow.
- [ ] Demo Mode banner is gone; zero synthetic/fabricated details exist.
- [ ] Medicine search filters by medicine name, brand, generic salt, and manufacturer.
- [ ] Weekly stock update saves in PostgreSQL, updates the public timestamp, and records the user in Stock Disclosure History.
- [ ] Overdue stock threshold triggers the visible stale-data warning banner when exceeded.
- [ ] Call Now (`tel:`), WhatsApp (`wa.me`), Google Maps link, and Contact Inquiry form work end-to-end.
- [ ] Counter QR Code PNG & PDF open the real `https://` production URL on a mobile phone.
- [ ] `/sitemap.xml`, `/robots.txt`, and `Pharmacy` JSON-LD render accurate verified data.
- [ ] `/admin` redirects unauthenticated users to `/admin/login`.
