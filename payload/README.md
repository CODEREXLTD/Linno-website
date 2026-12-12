# Linno website V3 on Payload CMS

The V3 "photo-led, people-first" design as a real site the whole team can edit.
It runs entirely on Cloudflare's **free** plan, with GitHub doing the heavy lifting.

This folder lives only on the `payload-v3-redesign` branch. It doesn't change `master`, the existing site or any other branch, and its workflows only run for this branch.

## How it works

```
Editors ──► CMS Worker (Payload admin + API)  ──► D1 database, R2 photos
                 │ press Publish
                 ▼
        commits payload/content-version.json on this branch
                 │ push
                 ▼
        GitHub Actions builds the site as static HTML
                 │
                 ▼
Visitors ◄── Site (static files on Cloudflare, free and unlimited)
```

- **Visitors** only ever load static files, so the public site is fast and can't hit the free plan's CPU limit.
- **Editors** use Payload at the CMS address. Only the team uses it, so traffic is tiny.
- **Publishing** updates the live site in about two to three minutes. Several publishes in a row collapse into one build.
- **Forms** on the static site post to the CMS, and the messages land in the Inbox.
- **Scheduled publishing** is run every 10 minutes by a small free cron Worker in `cron/`.

GitHub only runs "dispatch" and "schedule" workflows from a repo's default branch. That's why a publish makes a tiny commit on this branch instead: it starts the build without touching `master`.

### Staying on the free plan

| Piece | Free allowance | Our use |
| --- | --- | --- |
| Static site | Unlimited static requests | All visitor traffic |
| CMS Worker | 100,000 requests a day, 10 ms CPU each | Editors only |
| D1 | 5 GB, 5 million reads a day | Content |
| R2 | 10 GB, egress free | Photos |
| Cron Worker | Up to 5 cron triggers | 1 |
| GitHub Actions | Free for public repos | Builds |

The one thing to watch is the CMS Worker's 10 ms CPU limit. If editors start seeing occasional errors in the admin, the Workers Paid plan ($5 a month) removes it. Nothing else needs to change.

## What editors can change

Everything on the site comes from the admin at `/admin` on the CMS address.

- **Pages** are built from sections (hero photo, photo wall, founder letter, timeline, team grid, open roles, contact form, text and more). Add, remove, reorder and edit them.
- **Journal** posts, **Open roles**, **Team** and **Products** are their own lists. Pages that show them update by themselves.
- **Menu**, **Footer** and **Site settings** are edited once and used on every page.
- **Inbox** collects contact-form messages and newsletter signups.
- Handwritten notes are plain text fields. Wrap words in `*stars*` in headings to highlight them.

Pages and posts have drafts, autosave, version history, live preview (phone, tablet and desktop) and scheduled publishing. Saving a draft never changes the live site. Only Publish and Unpublish do.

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
pnpm payload migrate        # creates the local database
pnpm seed                   # loads the V3 content and the photos from ../public/images
pnpm dev                    # CMS and preview at http://localhost:3000, admin at /admin
```

To try the static site locally, keep `pnpm dev` running and in a second terminal:

```bash
USE_LOCAL_BINDINGS=1 NEXT_PUBLIC_CMS_URL=http://localhost:3000 pnpm build:site
cd out && python3 -m http.server 4000    # http://localhost:4000
```

Add `PUBLIC_SITE_URL=http://localhost:4000` to `.env` so the forms are allowed to post.

`SEED_FORCE=1 pnpm seed` wipes pages, products, team, jobs and photos and loads them again.

## Set it up on Cloudflare (one time)

Everything below uses the free plan.

1. **Sign in:** `pnpm wrangler login`
2. **Create the database and photo bucket:**
   ```bash
   pnpm wrangler d1 create linno-website
   pnpm wrangler r2 bucket create linno-website-media
   ```
   Put the printed `database_id` in `wrangler.jsonc`.
3. **Optional but recommended:** in the Cloudflare dashboard, turn on the bucket's public `r2.dev` address (or connect a domain). Photos then load straight from R2 and don't count against the CMS Worker's requests.
4. **GitHub token for publishing:** create a fine-grained token with access to this repository only and the permission **Contents: Read and write**.
5. **Deploy the CMS once by hand**, then add its secrets:
   ```bash
   pnpm run deploy                                  # migrations + CMS Worker
   pnpm wrangler secret put PAYLOAD_SECRET
   pnpm wrangler secret put PREVIEW_SECRET
   pnpm wrangler secret put CRON_SECRET
   pnpm wrangler secret put GITHUB_TOKEN
   ```
   Then set `PUBLIC_SITE_URL` in `wrangler.jsonc` to the site's address (step 7).
6. **Load the starting content into the live database:** `NODE_ENV=production pnpm seed`
   Then copy every post from the old WordPress blog (getin.coderex.co) into the Journal, images included:
   `NODE_ENV=production pnpm import:blog`. Run it again any time; posts already copied are skipped.
   Old `/blog/...` links redirect to the matching `/journal/...` page.
7. **Deploy the cron Worker:** set `CMS_URL` in `cron/wrangler.jsonc`, then
   ```bash
   pnpm run deploy:cron
   pnpm wrangler secret put CRON_SECRET --config cron/wrangler.jsonc
   ```
8. **Turn on the GitHub workflows** (repo Settings → Secrets and variables → Actions):
   - Secrets: `CLOUDFLARE_API_TOKEN` (Workers, D1 and R2 edit), `CLOUDFLARE_ACCOUNT_ID`, `PAYLOAD_SECRET`, `PREVIEW_SECRET`
   - Variables: `LINNO_V3_CMS_URL`, `LINNO_V3_SITE_URL`, optional `LINNO_V3_R2_PUBLIC_URL`, and `LINNO_V3_DEPLOY` = `true`
   - Optional: `LINNO_V3_IMPORT_BLOG` = `true` to copy old blog posts on each deploy (new ones only)

From then on, code pushed to this branch redeploys the CMS and the site, and every Publish rebuilds the site.

## Things to know

- Photos are shown at their uploaded size. Image resizing needs `sharp`, which doesn't run on Workers, so upload photos around 2000px wide.
- Contact-form messages land in **Inbox → Messages**. To also get them by email, add an email adapter (for example Resend, which has a free tier) to `payload.config.ts`.
- The newsletter block saves signups in **Inbox → Subscribers**, or posts to your email tool if you paste its form URL into the block.
- The footer's privacy link points to the current policy on linno.io until it is copied into a Text page here.
- Fonts (Sora, Inter, Caveat) load from Google Fonts. Sora is the provisional brand font until the final one is confirmed.

## Where things live

```
src/blocks/            section types editors can add to pages
src/collections/       pages, posts, team, jobs, products, media, inbox, users
src/globals/           menu, footer, site settings
src/components/        the React components that draw each section
src/app/(frontend)/    the public site and its styles
src/utilities/rebuild  starts a site build after a publish
scripts/build-site.mjs builds the static public site into ./out
site.wrangler.jsonc    static site hosting
cron/                  scheduled-publish cron Worker
src/seed/              starting content
```

## Deploy to Cloudflare from GitHub (recommended)

GitHub Actions does all the work. Add these repository secrets once
(GitHub → Settings → Secrets and variables → Actions → New repository secret):

| Secret | What to put in it |
|---|---|
| `LINNO_V3_CF_TOKEN` | A Cloudflare API token from the "Edit Cloudflare Workers" template, with **D1: Edit** added |
| `LINNO_V3_CF_ACCOUNT_ID` | Your Cloudflare account ID (Workers & Pages overview, right side) |
| `LINNO_V3_SECRET` | Any long random string. The CMS secrets are derived from it, so never change it |
| `LINNO_V3_GITHUB_TOKEN` | Optional. A fine-grained GitHub token with Contents: read and write on this repo, so publishing rebuilds the site |

The next push to `payload-v3-redesign` then creates the D1 database and R2 bucket if missing,
deploys the CMS and cron Workers, fills an empty CMS with the V3 content, copies the old blog
posts, and publishes the site. The run summary shows both addresses. Open the CMS `/admin`
right away and create the first account: it becomes the admin.

Before the first run, open **R2** and **Workers & Pages** once in the Cloudflare dashboard so both
are switched on. Everything stays on the free plan.
