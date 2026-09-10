# Deployment Guide

This guide takes you from a fresh clone to a deployed, demo-ready
instance of the School Management Platform.

## 1. Prerequisites

- **Node.js** 18.18+ (tested with Node 22) and npm
- A **PostgreSQL** database (Neon, Supabase, Railway, RDS, or local Postgres
  all work - the schema uses `relationMode = "prisma"` specifically so it
  runs cleanly on providers like Neon that don't support all native FK
  behaviors)
- A **Clerk** account (https://clerk.com) - this app uses Clerk for all
  authentication; there is no separate username/password table
- (Optional) A **Cloudinary** account, only needed if you want the profile
  photo upload widget on the Student form to work

## 2. Local setup

```bash
git clone <your-fork-url>
cd schoolManagement-main
npm install
```

Copy the environment template and fill it in:

```bash
cp .env.example .env
```

At minimum, fill in `DATABASE_URL`, `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY`,
and `CLERK_SECRET_KEY`. See the comments in `.env.example` for where each
value comes from.

## 3. Database setup

```bash
npx prisma migrate deploy   # applies the existing migrations
npx prisma generate         # generates the Prisma client
```

If you are starting a brand-new database and want to iterate on the
schema locally, use `npx prisma migrate dev` instead of `migrate deploy`.

## 4. Create the Super Admin

```bash
SUPER_ADMIN_PASSWORD='choose-a-strong-password' npm run create-super-admin
```

This creates (or resets, if it already exists) a Clerk user with the
`admin` role and a matching row in the `Admin` table. It is safe to
re-run at any time - it will not create duplicates. See
`.env.example` for the optional `SUPER_ADMIN_USERNAME`,
`SUPER_ADMIN_EMAIL`, `SUPER_ADMIN_FIRST_NAME`, `SUPER_ADMIN_LAST_NAME`
overrides.

## 5. Seed demo data (development/demo environments only)

```bash
ALLOW_DB_RESET=true \
DEMO_TEACHER_PASSWORD='...' \
DEMO_PARENT_PASSWORD='...' \
DEMO_STUDENT_PASSWORD='...' \
npm run db:seed
```

**This wipes all existing school data** (students, teachers, parents,
classes, lessons, exams, results, attendance, events, announcements)
and replaces it with a realistic demo dataset. It is guarded by the
`ALLOW_DB_RESET=true` flag specifically so it cannot be run against a
production database by accident. Never set that flag in a production
environment's saved configuration.

See `DEMO_GUIDE.md` for the accounts this creates and how to use them.

To wipe and reseed a local dev database from scratch (including
re-running migrations), use:

```bash
npm run db:reset
```

(`prisma migrate reset` - this also invokes the seed script automatically
via the `"prisma": { "seed": ... }` entry in `package.json`, so make sure
the environment variables above are set in your `.env` first.)

## 6. Local development

```bash
npm run dev
```

Visit http://localhost:3000 and sign in with the Super Admin or one of
the demo accounts.

## 7. Production build

Verify the production build locally before deploying:

```bash
npm run build
npm run start
```

`npm run build` runs `prisma generate` first (see `package.json`), so it
also validates your Prisma schema.

## 8. Deploying to Vercel

1. Push your repository to GitHub/GitLab/Bitbucket and import it in the
   Vercel dashboard, or run `vercel` from the project root.
2. Framework preset: Vercel auto-detects Next.js - no changes needed.
3. **Environment variables**: in Project Settings -> Environment
   Variables, add every variable from `.env.example` that has a value
   (at minimum `DATABASE_URL`, `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY`,
   `CLERK_SECRET_KEY`). Add them for the Production (and Preview, if
   used) environment.
4. **Database**: point `DATABASE_URL` at your production Postgres
   instance. Run migrations against it before or during your first
   deploy:
   ```bash
   DATABASE_URL='<production-url>' npx prisma migrate deploy
   ```
5. Deploy. Vercel will run `npm run build`, which runs `prisma generate`
   automatically.
6. After the first deploy, run the Super Admin script once against the
   production database (from your local machine or a one-off script,
   pointing `DATABASE_URL` and `CLERK_SECRET_KEY` at production):
   ```bash
   DATABASE_URL='<production-url>' CLERK_SECRET_KEY='<production-key>' \
     SUPER_ADMIN_PASSWORD='...' npm run create-super-admin
   ```
7. **Do not** run `npm run db:seed` against production - it is a
   destructive dev/demo tool by design (see the safeguard above).
8. **Custom domain**: add it under Project Settings -> Domains in
   Vercel, then update `NEXT_PUBLIC_APP_URL` (and, in your Clerk
   dashboard, the allowed origins/redirect URLs) to match.

## 9. Post-deployment checklist

- [ ] Can sign in as the Super Admin at the production URL
- [ ] Admin dashboard loads and shows non-zero counts
- [ ] Creating a Teacher/Student/Parent works end-to-end (a real Clerk
      user is created and the new record appears in the list)
- [ ] Role-restricted pages redirect correctly when visited by the wrong
      role (e.g. a teacher visiting `/list/teachers` directly)
- [ ] Uploaded student photos render correctly (if Cloudinary is
      configured)
- [ ] `npm run build` completes with no errors in your CI/CD pipeline

## Known environment limitation encountered while preparing this guide

In the sandboxed environment used to prepare this project, outbound
network access to Prisma's engine-binary CDN (`binaries.prisma.sh`) was
blocked by the network allowlist, so `prisma generate` / `next build`
could not be fully executed there to give you a locally-verified build
log. This is specific to that sandbox's network policy, not the
project - a normal developer machine, CI runner, or Vercel's build
environment all have the access they need. Run `npm run build` yourself
after pulling these changes to confirm a clean build; see
`FINAL_REPORT.md` for exactly what verification could and could not be
performed here.
