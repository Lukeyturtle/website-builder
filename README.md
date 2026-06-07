# websitebuilder

A multi-tenant, no-code portfolio site builder. Pick a template, edit text and images via forms,
publish to a free subdomain, and optionally attach a custom domain.

## Stack

- **Next.js 15** (App Router, TypeScript) + Tailwind v4 + shadcn-style UI primitives
- **Supabase** for auth, Postgres, and image storage
- **Vercel** for hosting + the Domains API (auto SSL on custom domains)
- **Zod + react-hook-form** to drive form-based content editing from typed template schemas

## Architecture

One Next.js app serves two surfaces, distinguished by host in `middleware.ts`:

1. The **editor app** on the apex (`websitebuilder.app` / `localhost:3000`) — marketing, auth,
   dashboard, editor, settings.
2. **Published sites** on any subdomain (`<slug>.websitebuilder.app`) or attached custom domain —
   `middleware.ts` looks up the site by host and rewrites to `/site/[siteId]`, which uses a
   service-role Supabase client to read the published site (RLS bypassed for anonymous visitors).

Templates live under `lib/templates/<id>/`. Each template ships a Zod schema, a default content
object, and a render component. The editor's `FormRenderer` walks the schema at runtime to
generate the appropriate inputs (text, textarea, URL, image upload, repeatable list).

## Setup

### 1. Install

```bash
npm install
```

### 2. Supabase

1. Create a new project at https://supabase.com.
2. In **Project Settings → API**, copy the URL, anon key, and service role key.
3. In **SQL Editor**, paste & run `supabase/migrations/0001_init.sql`.
4. (Optional, recommended in dev) **Authentication → Providers → Email**: turn off "Confirm email"
   so signup logs the user in immediately.

### 3. Environment

Copy `.env.example` to `.env.local` and fill in the values:

```bash
cp .env.example .env.local
```

- `NEXT_PUBLIC_APP_URL` — your app URL (no trailing slash). Local: `http://localhost:3000`.
- `NEXT_PUBLIC_ROOT_DOMAIN` — root domain for subdomain rewriting. Local: `localhost:3000`. Prod:
  e.g. `websitebuilder.app`.
- `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY` — from
  Supabase.
- `VERCEL_TOKEN`, `VERCEL_PROJECT_ID`, `VERCEL_TEAM_ID` (optional) — only needed when you start
  attaching custom domains. Create a token at https://vercel.com/account/tokens.

### 4. Run

```bash
npm run dev
```

Open http://localhost:3000.

To test subdomains locally, add entries to `/etc/hosts`:

```
127.0.0.1 demo.localhost
127.0.0.1 anothersite.localhost
```

Then visit `http://demo.localhost:3000` after publishing a site with the slug `demo`.

## Deploy to Vercel

1. Push this repo to GitHub.
2. Import into Vercel.
3. Set all env vars from `.env.example` in the Vercel project settings.
4. Add your apex domain (e.g. `websitebuilder.app`) and a **wildcard** subdomain (`*.websitebuilder.app`)
   under **Settings → Domains**.
5. Update `NEXT_PUBLIC_APP_URL` and `NEXT_PUBLIC_ROOT_DOMAIN` to the production values.

### Custom domains

Users attach their own domains from `/sites/[id]/settings`. The server action calls Vercel's
Domains API to add the domain to this project (Vercel handles SSL). The UI shows the required
CNAME record; once DNS resolves, the user clicks **Check status** and the site goes live on their
domain.

## Schema-driven content

To add a new template, drop a folder under `lib/templates/<id>/`:

```
lib/templates/my-template/
  schema.ts       // Zod schema. Use imageField() / textarea() / url() from lib/schemas.ts
                  // to hint the editor at semantic field types.
  default.ts      // Seed content used when a new site is created.
  Template.tsx    // Pure render component: ({ content }) => JSX
```

Then register it in `lib/templates/index.ts` and add a thumbnail at
`public/templates/<id>.svg`. No editor changes required — the form is generated from the schema.

## Scripts

```bash
npm run dev          # next dev
npm run build        # next build
npm run start        # next start
npm run lint         # next lint
npm run typecheck    # tsc --noEmit
```

## What's intentionally **not** here (yet)

- Stripe / billing (the `profiles.plan` column is reserved)
- Drag-and-drop canvas editor
- Per-template custom CSS / theming overrides
- Multi-owner / team sites
- Analytics for published sites
