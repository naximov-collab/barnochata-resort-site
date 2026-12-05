# Barnochata

> **Showcase copy.** This is the operating guide from the private repo. The Shopify archive (`01-shopify-export/`, `02-web-extract/`), the mockups and the photo masters are not included here, so rows that point to them will not resolve.

Source for barnochata.com, which has run on Cloudflare Workers since 9 November 2026, plus the August 2026 Shopify archive it was built from.

Archive fetched / organised: 18 August 2026. Live site: `site/` (see `site/DEPLOY.md`).

## Where things live

| Place | What is there | Rule |
| --- | --- | --- |
| **GitHub** `naximov-collab/Barnochata`, branch `main` | Everything in this folder except the local-only files below | Source of truth for the site. Change it here first, then deploy. |
| **This computer** `<local>\Barnochata` | A clone of `main`, plus the local-only files | Pull before you edit; push before you deploy. |
| **Cloudflare** Worker `barnochata` | Built `site/dist` served on `barnochata.com` | Deploy only a committed, pushed build (`site/DEPLOY.md`). |
| **Cloudflare** Worker `barnochata-www-redirect` | `www-redirect/`: 301 from `www.barnochata.com` to the apex | Redeploy only when `www-redirect/` changes. |
| **Cloudflare** Worker `barnochata-preview` | Same build on `workers.dev`, with `noindex` | Try a build there before going live. |
| **Cloudflare** zone `barnochata.com` (dashboard only) | DNS, mail records, HSTS preload, Bot Fight Mode, Brotli and other zone settings | Not in this repo. Live HSTS adds `preload` and the Bot Fight script; neither comes from `_headers`. |

Local only, never pushed (see `.gitignore`): `01-shopify-export/customers/`, the Shopify `Orders.csv`, `Draft Orders.csv` and `Activity.csv`, and the Matrixify export ZIP in `01-shopify-export/_original-zips/`. Snapshot ZIPs of the 9 November PR (`Barnochata-pr-b5c8.zip`, `Barnochata-site-only.zip`, `Barnochata-masters.zip`) sit one folder up in `<local>\` and are older than `main`.

## How to use this folder

| Path | What it is | Use it for |
| --- | --- | --- |
| `site/` | **The live website.** Astro static build, content in `site/content/*.yml` | Every price, sentence and photo guests see. `site/OWNER-GUIDE.md` for edits, `site/DEPLOY.md` to publish |
| `www-redirect/` | Small Worker for `www.barnochata.com` | Keeps www pointed at the apex |
| `01-shopify-export/` | **Their** Shopify Admin extract (theme ZIP, Matrixify, Content Files, product photos) | Originals, Liquid templates, full-resolution files |
| `02-web-extract/` | **This agent’s** pull from the old Shopify site | What guests saw before the move: rendered copy, catalog JSON, CDN images |
| `03-redesign/` | Plan, copy, research, photo masters and the mockup directions that led to `site/` | Background for design decisions; `masters/` feeds `npm run images` |
| `research/` | Conversation research (cost/traffic canvas + rebuild-plan canvas + `RESEARCH.md`) | Shopify vs Cloudflare cost, traffic, IA, competition, design directions |
| `Shopify archive/` | Leftover empty folders after the drop was reorganised | Ignore; see `MOVED.txt` |
| `00-README.md` | This file | Start here |

Customer PII, orders, and mailing lists (including `01-shopify-export/customers` and the Matrixify customer/order CSVs) were left local on purpose and are not in this GitHub repo.

Original download ZIPs were **copied** (not deleted) from `<local>\Downloads` into `01-shopify-export\_original-zips\`.

---

## SOURCE OF TRUTH

Two copies exist on purpose. They answer different questions.

### Prefer Admin export (`01-shopify-export`) for

- **Photos (originals).** Content Files include HEIC/JPG masters (some 3–5 MB). CDN copies in the web extract are often resized (`?width=533`) or Shopify-processed WebP. Rebuild photo library from `01-shopify-export/files/content-files/` and `01-shopify-export/products/product-images/`.
- **Theme / layout.** Dawn Liquid + JSON templates in `01-shopify-export/theme/`. Most “pages” (Gardens, Restaurant, FAQ, Contact, Packages…) have **empty page body HTML** in Admin — the real copy lives in theme section settings (`templates/page.*.json`, `sections/*-group.json`, `config/settings_data.json`).
- **Menus, redirects, translations keys, shop metadata.**
- **Product descriptions as authored** (same HTML as storefront, but without theme chrome).
- **Customers / orders** (PII — keep private; not needed for a public Cloudflare site).

### Prefer web extract (`02-web-extract`) for

- **Published copy as guests see it.** Theme-rendered homepage, rooms, restaurant, packages, gardens, facilities, services, FAQ, contact, policies, blog posts.
- **Catalog snapshot.** `catalog/products.json` and `collections.json` from official public URLs.
- **What is actually live right now** (Admin CSVs can include unpublished or older drafts; the live HTML is the public truth).
- **CDN URLs and current image alts.**

### Do not confuse

| Asset | Prefer | Not |
| --- | --- | --- |
| Room / garden photographs | Admin Content Files + product-files ZIP (originals) | CDN downloads (derivatives) |
| Page copy (Gardens, Restaurant, FAQ…) | Theme JSON + live HTML | Admin `Pages.csv` body (empty for those pages) |
| Restaurant menu item lists | Admin `Pages.csv` / `pages.jsonl` (tables) **and** live `/pages/starters` etc. | Theme only |
| Blog posts | Either (same HTML); Admin `articles.jsonl` is cleaner | Scraped HTML still has theme header/footer |
| Theme structure | Liquid in Admin theme | Rendered HTML |
| Policies | Live `/policies/*` (Shopify legal pages) | No dedicated Admin policy export was provided |
| Bengali | Footer + image alts (see below) | There is no full Bengali locale on the live site |

---

## What was found (their files)

Already dropped in the project as `Shopify archive\` (Images / Other / Theme), plus the original ZIPs still in Downloads:

| File in Downloads | What it is |
| --- | --- |
| `theme_export__barnochata-com-copy-of-updated-copy-of-barnochata-main__19AUG2026-0241am.zip` | Dawn theme (367 files) |
| `Export_2026-08-19_032234.zip` | Matrixify full shop CSV (19 sheets) |
| `7dfb70-3-files-1787087382346.zip` | Content Files — **complete** (194 files, matches `Files.csv`) |
| `7dfb70-3-files-1787087584103.zip` | Content Files — subset (90 files) |
| `7dfb70-3-product-files-1787087584103.zip` | Product images by handle (104 files, 7 rooms) |
| `7dfb70-3-pages-1787087584103.zip` | Native Shopify `pages.jsonl` (19 pages) |
| `7dfb70-3-articles-1787087584103.zip` | Native Shopify `articles.jsonl` (4 posts) |
| `7dfb70-3-blogs-1787087584103.zip` | Blog metadata (`news`, `travel-tips`) |
| `7dfb70-3-menus-1787087584103.zip` | `menus.jsonl` |

Shop: **Barnochata Resort** on `7dfb70-3.myshopify.com` (created 2023-12-29).
Live domain: https://barnochata.com (www redirects to apex).

No extra Barnochata/Shopify dumps were on Desktop or Documents.

---

## Admin export — present vs missing

**Present**

- Theme (Dawn, custom page templates: gardens, restaurant, faq, contact, day-visits, facilities, services, mitali)
- 7 products + 104 product images
- 19 pages (9 site pages + 10 restaurant menu tables)
- 4 Travel Tips articles + empty News blog
- 194 Content Files (logo, grounds, rooms, client logos, HEIC masters)
- Menus (main, footer, customer-account)
- 3 redirects
- Matrixify: products, collections, customers (132), orders, files, translations *keys*, shop, activity
- Theme settings + Bangladesh market context (`index.context.bd.json`)

**Missing / incomplete (do not invent)**

- **Translation values.** `Translations.csv` has originals only — no Bengali (or other) translated strings. Theme language selector is **off**.
- **Shopify Policies as an Admin file.** Privacy / refund / shipping / terms exist on the live storefront; they were not in the Matrixify zip as a Policies sheet.
- **Metafields / metaobjects content.** Metaobjects sheet is empty (0 rows).
- **Native “Online Store > Files” ZIP beyond the two files ZIPs** — those two *are* the files export.
- **Apps / booking widgets** (if any) were not exported.
- **Discounts, companies, payouts, draft orders** exported but empty.

---

## Web extract — what was captured

See `02-web-extract/inventory.md`.

- **46–50 HTML pages** (home, 7 rooms, 9 content pages, 10 menu pages, 4 blog posts + 2 blog indexes, 4 policies, collections, cart/search, locale probes)
- **7 products** in `catalog/products.json` (AkashMoni 20k, Shornali 20k, Banalota/Nilanjona 12.5k, Shymoli & Dipali 12k, Sreenagor/Mitali 10.5k BDT)
- **1 collection:** Accommodation
- **~248 CDN images** + 44 CSS files
- **Sitemaps** (index + products/pages/collections/blogs; child sitemaps need `?from=&to=` query or they error)
- **Bengali on the live site is thin:** footer line *প্রকৃতির মনোরম পরিবেশ উপভোগ করতে চাইলে বর্ণচ্ছটা রিসোর্ট আপনাদের জন্য।* plus some image alt text. `/bn` and `/bn-bd` are 404. `?locale=bn` still serves English.

**Problems**

- Bare `/sitemap_products_1.xml` (no query) failed; the index URL with `from`/`to` works and was saved.
- `/policies/subscription-policy` and `/policies/legal-notice` — 404 (not published).
- `/bn`, `/bn-bd` — 404.
- Homepage markdown was briefly overwritten by `?view=bd` (same slug); rewritten from `home.html`.
- No webfont files downloaded (Google/Shopify font CSS only; fonts load from `fonts.shopifycdn.com` at render time).
- Screenshots folder may be empty if the browser tab could not be used.

---

## Next step (not done)

Cloudflare rebuild has **not** been started.

**Plan + design mockups (19 Aug 2026):** see [`03-redesign/README.md`](03-redesign/README.md). Approve `PLAN.md` and one mockup direction before any production Pages build. Do not delete this archive.
