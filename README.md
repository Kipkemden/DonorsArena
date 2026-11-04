# Donors Arena

> **Where Generosity Makes a Difference.**

Donors Arena is a production-ready crowdfunding and online donation platform built for the Kenyan market, with support for international donors. It connects campaign organisers with donors through a transparent, verified, and financially accountable platform.

---

## Table of Contents

- [Overview](#overview)
- [Technology Stack](#technology-stack)
- [Features](#features)
- [Project Structure](#project-structure)
- [Environment Variables](#environment-variables)
- [Local Development](#local-development)
- [Database Setup](#database-setup)
- [Supabase Edge Functions](#supabase-edge-functions)
- [Supabase Storage Buckets](#supabase-storage-buckets)
- [Payment Integration (Paywave Express)](#payment-integration-paywave-express)
- [Creating the Admin Account](#creating-the-admin-account)
- [Deployment](#deployment)
- [Outstanding Production Requirements](#outstanding-production-requirements)

---

## Overview

Donors Arena is a full-stack web application with:

- A **public-facing** campaign discovery portal
- An **organiser dashboard** for creating campaigns, tracking donations, and requesting withdrawals
- A **comprehensive admin console** with financial intelligence, user verification, campaign management, withdrawal approval, and audit logging
- Real M-Pesa STK Push payments via **Paywave Express**, processed securely through Supabase Edge Functions
- Identity verification with **Supabase Storage** for private document management
- A 10% withdrawal fee model with full financial transparency for both organisers and administrators

---

## Technology Stack

| Layer | Technology |
|---|---|
| Frontend | React 19, TypeScript, Vite, Tailwind CSS v4 |
| Routing | TanStack Router (file-based) |
| State / Data | TanStack Query + Supabase JS client |
| Backend | Supabase (PostgreSQL, Auth, Storage, Edge Functions) |
| Payments | Paywave Express (M-Pesa STK Push via Supabase Edge Functions) |
| ORM / Migrations | Drizzle ORM + raw SQL migration files |
| UI Components | shadcn/ui (Radix UI primitives) |
| Icons | Lucide React |
| Forms | React Hook Form + Zod |
| Charts | Recharts |

---

## Features

### Public

- Homepage with live platform statistics, featured campaigns, category grid, how-it-works, and success stories
- Campaign browse with full-text search, category filters, sort by newest / ending soon / most funded
- Individual campaign pages with progress tracking, social sharing (WhatsApp, Twitter/X, Facebook, copy link), donor comments, and campaign updates
- All 12 campaign categories: Medical, Education, Funeral, Emergency, Community, Children & Family, Religious, Animal Welfare, Environmental, Business, Personal, Other

### Authentication

- Email/password registration and sign-in
- Forgot password and reset password flows
- Email confirmation callback handler
- Date of birth and organisation fields collected at registration
- Role-based access: visitor, organiser, admin

### Organiser Dashboard

- **Overview** — KPI cards, recent donations, verification status, notification preview
- **My Campaigns** — status badges, progress, edit/delete
- **Create Campaign** — multi-section wizard with all required fields
- **Donations Received** — searchable, filterable table with CSV export
- **Wallet** — financial summary: total raised, withdrawn, fees paid, available balance, transaction history
- **Withdrawals** — request withdrawal with live 10% fee breakdown (gross / fee / net), full status tracking
- **Campaign Updates** — post and manage updates for each campaign
- **Comments** — manage donor comments, reply as organiser
- **Notifications** — all platform notifications with mark-all-read
- **Verification** — submit identity documents (file upload to private Supabase Storage bucket)
- **Activation** — pay KES 500 activation fee via M-Pesa STK Push; the fee is credited as a donation to the Donors Arena Community Fund
- **Account Settings** — edit profile, change password

### Admin Console (`/admin`)

- **Overview** — platform-wide KPIs, pending queues, financial summaries
- **User Management** — search, suspend/reactivate, view profiles
- **Verification** — review submitted identity documents (signed URLs), approve / reject / request more info
- **Campaigns** — approve, reject, suspend, feature, remove campaigns
- **Withdrawals** — approve, reject, mark processing, record payout reference, confirm paid
- **Financial Intelligence** — per-user lifetime financials: total raised, withdrawn, fees paid, available balance; campaign-by-campaign breakdown; individual CSV export
- **Activation Payments** — view all activation payments, issue waivers with audit trail
- **Reports** — review and resolve flagged campaigns
- **Audit Logs** — every admin action logged with before/after values; searchable, exportable
- **Platform Settings** — configure activation fee, withdrawal fee rate, minimum/maximum withdrawal, contact details

### Payments

- M-Pesa STK Push via Paywave Express — all API calls from Supabase Edge Functions
- Auto-polling every 5 seconds (up to 10 attempts) for payment confirmation
- Webhook handler for real-time Paywave callbacks
- Donation totals updated only after server-confirmed payment
- KES 500 activation fee processed identically and credited to the Community Fund
- Donation receipts generated for every successful payment

---

## Project Structure

```
DonorsArena/
├── drizzle/
│   ├── schema.ts                    # Drizzle ORM schema definitions
│   └── migrations/                  # SQL migration files (0000–0006)
├── public/
│   └── images/                      # Campaign and hero images
├── src/
│   ├── components/                  # Shared UI components
│   │   ├── ui/                      # shadcn/ui primitives
│   │   ├── AdminShell.tsx           # Admin layout + navigation
│   │   ├── DashboardShell.tsx       # Organiser layout + navigation
│   │   ├── CampaignCard.tsx         # Campaign card, progress bar, badges
│   │   ├── Navbar.tsx               # Public navigation
│   │   ├── Footer.tsx               # Site footer
│   │   └── ...
│   ├── integrations/supabase/       # Supabase client + type definitions
│   ├── lib/
│   │   ├── auth.tsx                 # Authentication context + helpers
│   │   ├── types.ts                 # Shared TypeScript interfaces
│   │   ├── utils.ts                 # cn(), formatCurrency(), downloadCsv()
│   │   └── categories.ts            # Campaign category definitions
│   └── routes/
│       ├── index.tsx                # Homepage
│       ├── campaigns.tsx            # Campaign browse
│       ├── campaign.$slug.tsx       # Campaign detail + donate
│       ├── register.tsx             # Registration
│       ├── signin.tsx               # Sign in
│       ├── forgot-password.tsx      # Password reset request
│       ├── reset-password.tsx       # Password reset handler
│       ├── auth/callback.tsx        # Supabase Auth email callback
│       ├── contact.tsx              # Contact page
│       ├── about.tsx / faqs.tsx / terms.tsx / privacy.tsx / ...
│       └── _authenticated/
│           ├── dashboard/           # Organiser dashboard pages
│           └── admin/               # Admin console pages
├── supabase/
│   ├── config.toml
│   └── functions/
│       ├── _shared/cors.ts
│       ├── initiate-payment/
│       ├── check-payment-status/
│       ├── paywave-webhook/
│       ├── initiate-activation-payment/
│       └── check-activation-status/
├── .env                             # Local environment variables (never commit)
├── drizzle.config.ts
├── package.json
├── tsconfig.json
└── vite.config.ts
```

---

## Environment Variables

Create a `.env` file at the project root. **Never commit this file.**

```env
# Supabase
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your-supabase-anon-key

# Supabase Edge Functions base URL
VITE_SUPABASE_FUNCTIONS_URL=https://your-project.supabase.co/functions/v1
```

The following variables are set in the **Supabase Edge Functions environment** (not in `.env`):

```
PAYWAVE_API_KEY=your-paywave-express-api-key
PAYWAVE_EMAIL=your-paywave-account-email
SUPABASE_URL=https://your-project.supabase.co
SUPABASE_SERVICE_ROLE_KEY=your-supabase-service-role-key
```

Set these in the Supabase dashboard under **Project Settings → Edge Functions → Secrets**, or using the Supabase CLI:

```sh
supabase secrets set PAYWAVE_API_KEY=your_key
supabase secrets set PAYWAVE_EMAIL=your_email
supabase secrets set SUPABASE_SERVICE_ROLE_KEY=your_service_role_key
```

---

## Local Development

**Prerequisites:** Node.js 18+, npm or bun, Supabase CLI

```sh
# Install dependencies
npm install
# or
bun install

# Start the development server
npm run dev
# or
bun run dev
```

The app runs at `http://localhost:3000`.

---

## Database Setup

### 1. Create a Supabase project

Go to [supabase.com](https://supabase.com), create a new project, and copy your project URL and anon key into `.env`.

### 2. Run migrations

All schema, RLS policies, seed data, and functions are in `drizzle/migrations/`. Run them in order against your Supabase database:

```sh
# Using Drizzle Kit (requires DATABASE_URL in .env)
npx drizzle-kit migrate

# Or run each SQL file directly in the Supabase SQL editor:
# 0000_donors_arena_schema.sql        — tables, indexes, RLS, grants
# 0001_donors_arena_seed_reference.sql — categories, platform settings
# 0002_donors_arena_seed_campaigns.sql — 20 demo campaigns
# 0003_donors_arena_seed_demo_data.sql — 115 donations, comments, withdrawals
# 0004_donors_arena_profile_fkeys.sql  — profile foreign key additions
# 0005_donors_arena_profile_signup_trigger.sql — on_auth_user_created trigger
# 0006_donors_arena_payment_and_missing.sql — payment columns, Community Fund
```

### 3. Admin account

The seed data creates two admin accounts:

| Email | Password |
|---|---|
| admin@donorsarena.com | Arena-Admin-2026! |
| admin2@donorsarena.com | Arena-Admin-2026! |

**Change these passwords immediately after first login.**

To create additional admin accounts:

1. Register normally through the app.
2. In the Supabase SQL editor, run:

```sql
INSERT INTO public.user_roles (user_id, role)
SELECT id, 'admin'
FROM public.profiles
WHERE email = 'new-admin@example.com';
```

---

## Supabase Edge Functions

### Deploy all functions

```sh
# Install Supabase CLI if not already installed
npm install -g supabase

# Link to your project
supabase link --project-ref your-project-ref

# Deploy all Edge Functions
supabase functions deploy initiate-payment
supabase functions deploy check-payment-status
supabase functions deploy paywave-webhook
supabase functions deploy initiate-activation-payment
supabase functions deploy check-activation-status
```

### Paywave webhook configuration

After deploying `paywave-webhook`, copy its URL:

```
https://your-project.supabase.co/functions/v1/paywave-webhook
```

Set this URL as the **Webhook URL** in your Paywave Express dashboard under account settings. Paywave will send POST notifications to this endpoint for every completed, failed, or cancelled transaction.

---

## Supabase Storage Buckets

Create the following bucket in the Supabase dashboard under **Storage**:

| Bucket name | Access | Purpose |
|---|---|---|
| `verification-documents` | Private | Identity documents uploaded by organisers |

### Bucket RLS policies

Run this in the Supabase SQL editor after creating the bucket:

```sql
-- Allow authenticated users to upload their own documents
CREATE POLICY "Users can upload own verification documents"
ON storage.objects FOR INSERT
TO authenticated
WITH CHECK (
  bucket_id = 'verification-documents'
  AND (storage.foldername(name))[1] = auth.uid()::text
);

-- Allow users to read their own documents
CREATE POLICY "Users can view own verification documents"
ON storage.objects FOR SELECT
TO authenticated
USING (
  bucket_id = 'verification-documents'
  AND (storage.foldername(name))[1] = auth.uid()::text
);

-- Allow admins to read all documents
CREATE POLICY "Admins can view all verification documents"
ON storage.objects FOR SELECT
TO authenticated
USING (
  bucket_id = 'verification-documents'
  AND public.has_role(auth.uid(), 'admin')
);
```

---

## Payment Integration (Paywave Express)

Donors Arena uses [Paywave Express](https://paywavexpress.co.ke) for M-Pesa STK Push payments.

### Account setup

1. Sign up at [paywavexpress.co.ke](https://paywavexpress.co.ke)
2. Link your M-Pesa Till Number or Paybill account
3. Subscribe (KES 400/month or KES 4,000/year)
4. Copy your `api_key` from the dashboard
5. Set `PAYWAVE_API_KEY` and `PAYWAVE_EMAIL` as Edge Function secrets (see [Environment Variables](#environment-variables))

### Payment flow

1. Donor enters phone number and amount
2. Frontend inserts a `pending` donation row and calls `initiate-payment` Edge Function
3. Edge Function calls Paywave `/v1/stkpush` — customer receives M-Pesa PIN prompt
4. Frontend auto-polls `check-payment-status` every 5 seconds (max 10 attempts)
5. Separately, Paywave sends a POST to the `paywave-webhook` Edge Function on completion
6. Donation status is updated to `completed` only after server-side confirmation
7. Donation receipt is generated and organiser is notified

The same flow applies to the KES 500 activation fee, with the fee credited as a donation to the Donors Arena Community Fund campaign.

---

## Deployment

### Build for production

```sh
npm run build
# or
bun run build
```

Output is in the `.output/` directory.

### Recommended hosting

- **Frontend:** Vercel, Netlify, or Cloudflare Pages
- **Backend:** Supabase (managed — no separate deployment needed)
- **Edge Functions:** Deployed to Supabase as described above

### Vercel deployment

```sh
npm install -g vercel
vercel --prod
```

Set all `VITE_` environment variables in the Vercel project dashboard under Settings → Environment Variables.

### Cloudflare Pages / Workers

The project uses Vite with `@tanstack/react-start`. Configure the build command as `npm run build` and the output directory as `.output/public`.

---

## Outstanding Production Requirements

Before accepting real donations, the following must be completed:

| Item | Priority |
|---|---|
| Obtain and configure a live Paywave Express account with your M-Pesa Till/Paybill | Critical |
| Configure the Paywave webhook URL in the Paywave dashboard | Critical |
| Create the `verification-documents` Supabase Storage bucket with correct RLS | Critical |
| Change all default admin passwords | Critical |
| Configure Supabase Auth email templates (confirmation, password reset) with Donors Arena branding | High |
| Set up a custom SMTP provider in Supabase Auth for production email delivery | High |
| Review and comply with Kenya's Data Protection Act requirements | High |
| Legal review of Terms & Conditions, Privacy Policy, and Refund Policy | High |
| Obtain applicable licences from CBK or relevant authorities for payment facilitation | High |
| Implement rate limiting on public donation and registration endpoints | High |
| Set up monitoring and alerting (e.g. Sentry, Supabase logs, uptime monitoring) | Medium |
| Configure a custom domain and SSL certificate | Medium |
| Add international card payment support (Stripe or similar) | Medium |
| Implement SMS notifications via Africa's Talking or similar provider | Medium |
| Conduct a third-party security audit before public launch | High |

---

## Demo Data

The platform ships with realistic demonstration data:

- 26 fictional user profiles (various verification and activation statuses)
- 20 approved campaigns across all 12 categories
- 115 donation records (various statuses, amounts, and donors)
- Comments, campaign updates, withdrawal records, and activation payments

All demo data is clearly fictional. No real identity documents or payment references are included.

---

## Licence

Proprietary. All rights reserved. © 2026 Donors Arena.
