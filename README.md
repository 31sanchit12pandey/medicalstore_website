# UPFSDA-Ready Public Medical Store Website

A customer-facing pharmacy website and owner management portal for an individual medical store operating in Uttar Pradesh, India. Built with Next.js (App Router, TypeScript), Tailwind CSS, PostgreSQL, and Prisma.

## Key Capabilities

- **Public Pharmacy Portal**:
  - Top information bar & responsive navigation (`Home`, `About Us`, `Medicines & Availability`, `Our Pharmacist`, `Pharmacy Licence`, `Contact Us`).
  - Live medicine availability search by medicine name, brand, generic name, and manufacturer (without exposing batch quantities, customer data, or medical advice).
  - Drug Licence & Appointed Registered Pharmacist disclosure cards (only displays owner-verified information).
  - Weekly Stock Disclosure page with timestamped disclosure history, configurable update frequency, and automatic stale-data warning when overdue.
  - Conditional Hospital Pharmacy PTR/PTC price disclosure fields (disabled by default for ordinary retail pharmacies).
  - Store location, opening hours, Call Now, WhatsApp, Google Maps integration, and validated inquiry form.
- **Owner Admin Dashboard (`/admin`)**:
  - Protected with bcrypt password hashing, signed HTTP-only JWT cookies, and login rate limiting.
  - 12 management modules covering Profile & Client Handover, Licence Details, Pharmacist Profile & Photo Upload, Medicine Catalogue CRUD, Weekly Stock Publish, Content & SEO, Opening Hours, Contact & Inquiries Inbox, QR Code PNG/PDF Generator, Live Website Preview, and Update Audit History.
- **SEO & Counter QR**:
  - Dynamic page metadata, canonical URLs, `Pharmacy` JSON-LD structured data, `/sitemap.xml`, `/robots.txt`, Google Search Console verification, and optional GA4 analytics.
  - High-resolution QR code PNG and print-ready A4 Counter Poster PDF generation (`qrcode` + `pdf-lib`) with localhost protection.

## Local Development

1. Copy `.env.example` to `.env` and adjust values as needed.
2. If you do not have a local PostgreSQL service installed, start the included local PostgreSQL wire-protocol server (backed by PGlite) in one terminal:
   ```bash
   npm run db:local-pg
   ```
3. Push the Prisma schema and seed demo data + initial admin user:
   ```bash
   npm run db:push
   npm run db:seed
   ```
4. Start the development server:
   ```bash
   npm run dev
   ```
5. Open `http://localhost:3000` for the public website and `http://localhost:3000/admin/login` for the owner dashboard.

## Production Deployment

See [DEPLOYMENT.md](./DEPLOYMENT.md) for production environment variables, PostgreSQL migrations, HTTPS hosting, Google Search Console sitemap submission, backups, and client handover checklist.
