# Barnochata: resort website, rebuilt and run with AI agents

**Live at [barnochata.com](https://barnochata.com).**

Ivan rebuilt this site with Grok Build / Grok Bot agents, Cursor and Claude. **51 Playwright tests** run in Chromium, plus smoke tests in WebKit and Firefox.

**Status: live on Cloudflare Workers since 9 November 2026.** The source is maintained here, and the latest release went out on 4 December 2026.

Barnochata is a garden resort with seven cottages near Dhaka, Bangladesh. Ivan moved its website off a paid Shopify store to a fast static site that is owned and run in-house. The new site is in English and Bangla, is built for phones on mobile data, and every change passes automated checks in four browsers before it goes live.

<p align="center">
  <img src="docs/screenshots/home-desktop.png" width="70%" alt="barnochata.com, desktop" />
  <img src="docs/screenshots/home-phone.png" width="22%" alt="barnochata.com, phone" />
</p>

## What Ivan built
- **Migration off Shopify (9 Nov 2026).**
  - Pulled the old store's content, photos and catalogue.
  - Rebuilt every page as a static Astro site.
  - Kept old URLs alive with 153 redirect rules, so search rankings and shared links still work.
- **Content anyone can edit.** Prices, text and photos live in `site/content/*.yml`, with a plain-English `site/OWNER-GUIDE.md` so prices and copy can be edited without a developer.
- **SEO in two languages.** It has English and Bangla search pages, schema.org data, breadcrumbs, per-page Open Graph images and a 40-URL sitemap.
- **Speed.**
  - Responsive images come from masters (`npm run images`), with a per-page size budget.
  - Strict CSP and caching headers.
  - Lighthouse scripts.
- **Own analytics (4 Dec 2026).** Google Analytics was replaced with a small tap counter on Cloudflare Analytics Engine (`site/scripts/taps.mjs`, `site/worker/`). It tracks the bookings that matter, such as WhatsApp and phone taps, without third-party cookies.
- **www redirect Worker** (`www-redirect/`) and a separate `noindex` preview Worker for trying builds.

## Architecture

```mermaid
flowchart LR
  C[site/content/*.yml<br/>prices, copy, photos] --> B[Astro build]
  M[photo masters] -->|npm run images| B
  B --> CHK[npm run check<br/>size budget, titles, banned words]
  CHK --> PW[Playwright<br/>Chromium, WebKit iPhone, Firefox]
  PW --> GH[GitHub Actions<br/>site-checks.yml]
  GH --> DEP[Manual deploy<br/>wrangler]
  DEP --> W[Cloudflare Worker<br/>barnochata.com]
  W --> AE[Analytics Engine<br/>tap counter]
  WWW[www-redirect Worker] --> W
```

**Stack:** Astro, TypeScript/JavaScript, Cloudflare Workers + Analytics Engine, Playwright, GitHub Actions.

## How it is built and managed
- **42 commits and 13 pull requests (#2–#14)** between 4 September and 4 December 2026. Work goes through branches named by topic (`seo/…`, `content/…`, `design/…`, `perf/…`), and several PRs were opened by AI coding agents (`claude/…` branches).
- **AI-assisted, human-approved.** Ivan directs and approves every change. AI coding agents do most of the implementation:
  - my Grok Bot website agent;
  - Claude, credited as co-author on 20 commits;
  - Cursor agents.

  `00-README.md` is the operating guide those agents follow: where things live, what the source of truth is, and the rule that only a committed, pushed build may go live.
- **CI on every push and PR** (`.github/workflows/site-checks.yml` in the working repo; in this copy the file is at `ci/site-checks.yml` until it is moved back into `.github/workflows/`). The pipeline runs the build, then the page checks, then the Playwright tests. There are 13 spec files covering accessibility, crawling, headings, no-JS, galleries, tracking and speed. Chromium runs the full suite, and WebKit (iPhone 13 and SE) and Firefox run smoke tests. Locally, 51 tests pass on Chromium.
- **Deploys** are manual, through `site/DEPLOY.md`: try on preview, then go live with a committed build.

## Running it
```bash
cd site
npm ci
npm run build && npm run check
npx playwright install chromium && npx playwright test --project=chromium
```

## Privacy
- Phone numbers and the booking email in docs and tests are replaced with placeholders. The live site carries the real contact details.
- The Shopify customer, order and mailing-list exports were never in the repo.
- AI-generated design mockups and the raw Shopify archive are left out of this copy.
