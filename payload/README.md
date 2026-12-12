# Linno website on Payload CMS

The V3 "photo-led, people-first" design, rebuilt as a real site that the whole team can edit.
It runs on Cloudflare Workers, stores content in Cloudflare D1 and photos in Cloudflare R2.

This folder is a separate app. The older Next.js site in the repo root is untouched.

## What editors can change

Everything on the site comes from the admin at `/admin`.

- **Pages** are built from sections (hero photo, photo wall, founder letter, timeline, team grid, open roles, contact form and more). Add, remove, reorder and edit them.
- **Journal** posts, **Open roles**, **Team** and **Products** are their own lists. The pages that show them update by themselves.
- **Menu**, **Footer** and **Site settings** are edited once and used on every page.
- **Inbox** collects contact-form messages and newsletter signups.
- Handwritten notes are plain text fields. Wrap words in `*stars*` in headings to highlight them.

Every page and post has drafts, autosave, version history, live preview (phone, tablet and desktop) and scheduled publishing.

### Roles

| Role | Can do |
| --- | --- |
| Admin | Everything, including creating accounts and changing roles |
| Editor | All content, menu, footer, settings and the inbox |
| Author | Write journal posts and upload photos. An editor publishes them |

The first account created on a fresh database is always an admin.

## Run it on your computer

Needs Node 22.23+ and pnpm.

```bash
cd payload
cp .env.example .env        # then fill in the secrets
pnpm install
pnpm payload migrate        # creates the local D1 database
pnpm seed                   # loads the V3 content and the photos from ../public/images
pnpm dev                    # http://localhost:3000 and http://localhost:3000/admin
```

`SEED_FORCE=1 pnpm seed` wipes pages, products, team, jobs and photos and loads them again.

## Deploy to Cloudflare

You need a Cloudflare account on the **Workers Paid** plan (the app is bigger than the free plan's size limit).

1. Sign in: `pnpm wrangler login`
2. Create the database and bucket:
   ```bash
   pnpm wrangler d1 create linno-website
   pnpm wrangler r2 bucket create linno-website-media
   ```
   Copy the `database_id` it prints into `wrangler.jsonc`.
3. Add the secrets to the Worker:
   ```bash
   pnpm wrangler secret put PAYLOAD_SECRET
   pnpm wrangler secret put PREVIEW_SECRET
   pnpm wrangler secret put CRON_SECRET
   ```
   Set `NEXT_PUBLIC_SERVER_URL` (for example `https://linno.io`) in `.env` before building.
4. Deploy: `pnpm run deploy`. This runs the database migrations, then builds and uploads the Worker.
5. Load the starting content into the live database once:
   ```bash
   NODE_ENV=production CLOUDFLARE_ENV= pnpm seed
   ```
6. Open `/admin` on the live site and create the first account.

The build talks to your real D1 and R2, so it needs `CLOUDFLARE_API_TOKEN` when it runs in CI.

### Scheduled publishing

Workers don't run background tasks, so `.github/workflows/payload-scheduled-publish.yml` calls the job queue every 10 minutes.
Add the `PAYLOAD_SITE_URL` and `PAYLOAD_CRON_SECRET` repository secrets and set the repository variable `PAYLOAD_SCHEDULE_ENABLED` to `true`.

## Things to know

- Photos are shown at their uploaded size. Image resizing needs `sharp`, which doesn't run on Workers yet, so upload photos around 2000px wide.
- Contact-form messages land in **Inbox → Messages**. To also get them by email, add an email adapter (for example Resend) to `payload.config.ts`.
- The newsletter block saves signups in **Inbox → Subscribers**, or posts to your email tool if you paste its form URL into the block.
- Fonts (Sora, Inter, Caveat) load from Google Fonts. Sora is the provisional brand font until the final one is confirmed.

## Where things live

```
src/blocks/          section types editors can add to pages
src/collections/     pages, posts, team, jobs, products, media, inbox, users
src/globals/         menu, footer, site settings
src/components/      the React components that draw each section
src/app/(frontend)/  the public site and its styles
src/seed/            starting content
```
