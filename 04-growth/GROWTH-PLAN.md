# Barnochata.com growth plan: assessment, benefit table and implementation guide

Written 16 November 2026. Site assessed: https://barnochata.com (GitHub `main` at 77df487, live Worker version 3e80aa44).

## Context

the owner wants the website to bring in as many guests as possible. He asked for a critical assessment of design, performance (for phones in Bangladesh) and search ranking, a simple table of changes with the size of each benefit, an honest answer on reaching the "top three" on Google and in AI answers, and an implementation guide another agent can follow.

Decisions the owner has already made (16 Nov):
- He manages the Google Business Profile himself.
- Booking stays as it is: WhatsApp, phone, email. **No date picker or booking form.**
- Full Bangla pages are wanted.
- Off-site work (reviews, listings, articles) should be covered as a checklist for him and resort staff.

**Status: in progress.** An implementing agent works one pull request at a time from Part 4. Part 5 is for the owner and resort staff.

**Done on 16 November 2026 (rows 3 and 6, "search content"), branch `seo/search-pages`:**
- New pages in English and Bangla: `/corporate/`, `/picnic/`, `/family/`, `/couples/`, `/faq/`. Bangla versions of home, stay, day, location and contact at `/bn/…`, with reciprocal hreflang, sitemap `xhtml:link` rows and a language link in the footer.
- Keyword line inside each H1 (4.7), titles of at most 60 characters, questions and FAQPage markup on `/day/`, the policy questions moved to `/faq/`, each cottage page linking to all other cottages, footer links to the new pages.
- Facts the owner supplied: groups of up to 200, covered seating for 300, backup generator, parking for cars and buses, picnic groups of up to 50, no outside food, alcohol or pets, pool open in the daytime and not supervised, extra beds and cots on request, couples must show a marriage certificate or NID, about 40 minutes from central Dhaka (all "about an hour" and "45 minutes" copy was changed).
- `npm run check` now measures page size in brotli (12 KB) and fails on more than one H1, titles over 60 characters, descriptions over 160, or duplicates. Test screenshots go to the temp folder (`SHOTS_DIR`).

**Where this departs from Part 4:**
- **Bangla architecture (4.9).** One data-driven template, `src/components/Landing.astro`, renders all new pages and all Bangla pages from `content/landing/<page>.yml` (`en:` and `bn:` blocks). Prices are `{placeholders}` filled from `site.yml` and `day.yml` by `src/lib/i18n.ts`; language pairs live in `src/lib/routes.ts`. The existing English pages were not moved into views.
- **No review gate.** the owner chose to publish Bangla straight away, so there is no `reviewed:` flag or noindex stage. The Bangla was checked by a second model, not a native speaker.
- **Not yet in Bangla:** the seven cottage pages, eat, grounds, gallery and policies. Cottage names stay in Latin script until their sign spellings are confirmed.
- **No guides section.** The day-long price guide became questions on `/day/` instead, to avoid two pages competing for the same searches. The old corporate and family blog posts now redirect to `/corporate/` and `/family/`.

**Done on 16 November 2026 (row 4, "design and conversion", 4.4), branch `design/conversion-fixes`:**
- "4.2 on Google from 1,200+ reviews" in every footer, in the booking panel and on the home page, linking to the listing (`data-ev="reviews"`, so it is not counted as a directions tap). Value and check date in `site.yml` (`google_rating`, `google_reviews`, `google_checked`).
- Guest quotes: `content/reviews.yml` and `src/components/Reviews.astro`. Shown on the home page once the owner supplies quotes with `approved: true`. Google shows review text only when signed in, so none were copied.
- Price in the first screen of the English and Bangla home and day pages.
- A WhatsApp message per page (`wa:` in `site.yml`, `pageWa()` in `content.ts`). "Enquire" in the header opens WhatsApp with that message.
- Visible buttons on location, policies and 404 (`.btn line`). Readable prices and links in dark mode. Menu links 44px tall, a larger breadcrumb tap area, a visible focus ring, desktop "Call" shows the number, and a `theme-color`.
- Photo viewer (`src/components/Lightbox.astro`, `public/site.js`): previous/next buttons, arrow keys, swipe, a photo count. Gallery tiles open the large photo instead of the 480px card.

**Still open from the owner:** five to ten guest quotes for `content/reviews.yml`; whether 200 or 300 is the largest group; music rules; refund method; routes from Uttara, Mirpur and the airport; cottage name spellings in Bangla.

---

## Part 1. Verdict in short

| Area | Today | Verdict |
| --- | --- | --- |
| Speed | Pages are 7–9 KB compressed, one 3 KB script, no web fonts. Lab score 99–100; largest paint 0.24 s on simulated 4G and about 1.1–1.7 s on simulated 3G. | **Already near the ceiling.** Only small fixes are left. Every measurement so far was taken from the US or Europe; nobody has measured a real phone in Bangladesh. |
| Design | Calm, editorial and consistent on phone and desktop. Clear sticky WhatsApp and Call bar. | **Good, with real faults**: no guest reviews anywhere, prices unreadable in dark mode, three invisible buttons, the same "book a stay" WhatsApp message on every non-cottage page, a weak photo viewer. |
| Search (brand) | #1 for the main spellings of the resort's name; a few rarer spellings sit at 2–7. | **Done.** Where Google shows the search used, 89% of clicks are people who already know the name. (About a quarter of clicks have no search shown.) |
| Search (everything else) | Positions 7–9 for "resort near Dhaka" and day-long searches; #2 for "resort in Savar". 505 clicks in three months from 38,650 appearances. | **The main opportunity.** The site has no page aimed at picnic, corporate, family, couple or "with price" searches, and nothing substantial in Bangla. |
| Google Maps | 4.2 stars, 1,204 reviews. Among the Savar resorts shown beside it, only BCDM Savar has more (4.4 from 4,400); the others have 200–530 at 3.9–4.2. In my check it was not in the three-hotel box at the top. | **Under-used.** Probably the biggest lever, but it has no baseline until the owner exports the listing's own numbers. What decides the three-hotel box was not tested. |
| Other sites and AI answers | Listed on GoZayaan and in one vromonguide.com article on Savar and Ashulia resorts. Absent from ShareTrip, TripSilo, Tripadvisor and the news-site lists checked. Several directory entries carry wrong names, phones and descriptions. | **The likely reason AI assistants don't name the resort.** They mostly quote those articles and listings. |

### Evidence this rests on

- **Search Console, 15 Aug – 14 Nov 2026** (the owner's export): 6,141 clicks, 80,966 appearances, 98% from Bangladesh, 75% on phones.
- **Brand vs the rest** (top 1,000 searches): brand 4,176 clicks; everything else 505 clicks on 38,650 appearances, average position about 9.
- **Biggest non-brand groups by appearances**: "near me" 11,052 (position 8.8); "resort near Dhaka" style 10,945 (9.3); day-long and picnic 3,273 (8.9); Savar and Ashulia 2,756 (6.3); couple 1,597 (8.6); pool 1,349 (8.0).
- **The day page matters most after the home page**: the old day-visits address earned 1,347 clicks, 22% of all search clicks.
- **Trend**: weekly clicks ran at about 370–420 in September and 492 in the week of 17 October, then about 230–260 in each of the last three weeks, going into the winter picnic season. The cause is not known.
- **Since launch (9 Nov)**: daily appearances fell from about 520 to about 330 while clicks held at about 35 a day. That is five days of data during a site move. It is a watch item, not a result. Recheck on 30 November, search by search.
- **Real Google results, Bangladesh setting, 16 Nov** (checked from a European connection, so local ordering may differ):
  - "resort near dhaka": a Bangla travel-blog list (vromonguide.com), then two resorts' own sites (Kazi, DERA), ShareTrip, Mawa Resort, Tripadvisor. Barnochata not in the first ten seen.
  - "day long package resort near dhaka": resorts' own dedicated day-long pages hold the top spots (DERA, Arshinagar, Garden Centre).
  - "resort in savar": Eden Garden first, **Barnochata second**. The three-hotel box above showed three smaller rivals (two with a price, one without); Barnochata appeared in the longer list below.
  - "ঢাকার কাছে রিসোর্ট": lists, videos and one rival's Bangla article. Barnochata absent.
- **Rival pages checked**: DERA's day-long page carries questions and answers and a rating in its code; Kazi's home page has a keyword heading ("corporate day out and events venue").
- **Bing**: a search for the site's own pages returned none on 16 November, which suggests Bing has not indexed it.
- **Old Shopify addresses**: all 36 that earned search traffic redirect to the right new page.
- **All 140 redirects, headers and the build** were verified against the live site on 15 November.

---

## Part 2. The table for the owner

**How to read the percentage.** It is the estimated change in **enquiries per month from the website and the Google listing together** compared with today, once the change has had time to work. On the website that means taps on WhatsApp and Call. On the listing it means calls, messages and direction requests, which never touch the website and are counted in the listing's own report. These are estimates, not measurements: website tracking only began on 9 November and the listing's numbers have not been exported. The rows overlap, so they do not add up. "Confidence" says how sure the estimate is.

| # | Change | Type | Who does it | Est. benefit | Confidence | Size |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | Count enquiries properly: fix lost WhatsApp and Call taps, record real phone speed in Bangladesh, track position search by search | Measurement | Agent | 0% directly; without it no other row can be proven | High | **Do first** |
| 2 | Google Maps listing: complete every field, add the day-long package as a service, weekly photos and posts, answer every review, ask every guest for a review | Google Maps | the owner and staff | +15–30%, counted in the listing's own report | Low to medium | **Major** |
| 3 | New pages for what people actually search: day-long with prices, corporate day out, picnic, FAQ, how to get here, plus search-friendly headings on existing pages | Search content | Agent, with facts from the owner | +10–25% | Medium | **Major** |
| 4 | Trust and clarity on every page: "4.2 on Google from 1,200+ reviews" with real guest quotes, price in the first screen, the right WhatsApp message per page, fix invisible buttons and unreadable dark-mode prices | Design and conversion | Agent | +8–20% | Medium | **Major** |
| 5 | Get named where the top results are: vromonguide's main "near Dhaka" list, ShareTrip, TripSilo, the news-site lists, Tripadvisor; correct wrong directory entries; refresh vlogs that quote old prices | Off-site | the owner and staff | +10–25% over 6–12 months | Low | **Major, slow** |
| 6 | Full Bangla pages for home, cottages, day packages, location, contact, FAQ and the new pages | Search content | Agent, checked by a native speaker | +5–12% | Low | Moderate |
| 7 | Booking sites: keep the existing GoZayaan listing current; decide whether to add Booking.com or Agoda | Listing | the owner's decision (commission, and availability must be kept up) | Unknown | Not estimated | Decide later |
| 8 | Search housekeeping: shorter titles, fuller structured data, photo descriptions, more links between pages, Bing Webmaster Tools and Bing Places | Technical SEO | Agent; Bing sign-up by the owner | +2–5% | Medium | Minor |
| 9 | Speed fixes: stop phones downloading two hero photos, delay analytics until a tap, lighter gallery and grounds photos, longer caching | Performance | Agent | +1–3% | Medium | Minor |
| 10 | Tidy-up: fix the failing page-size check and the out-of-date speed script | Maintenance | Agent | 0% | High | Hygiene |

**Where row 3's figure comes from.** Searches without the resort's name bring about 170 clicks a month at an average position of 9. Results in third place typically get about three times the clicks of results in seventh to ninth. That would add roughly 300–350 clicks a month to a base of about 2,000, or about 15%. Pages for picnic and corporate searches, where the site does not appear at all today, account for the rest of the range.

**Reading it together.** If rows 2 to 5 are all done well, my judgement is **30–60% more enquiries from the website and the Google listing within six to nine months**, mostly from rows 2 and 3. That is a judgement, not a calculation, until row 1 has produced baselines. Speed work (row 9) will not move bookings, because the site is already fast.

---

## Part 3. Can it be in the top three?

**It depends on the search. There are four different cases.**

| Search | Today | Top three? | What it takes |
| --- | --- | --- | --- |
| The resort's name, main spellings | #1 | **Already there** | Nothing. |
| "resort in Savar", "resort in Ashulia" | #2–#5 on the page; not in the three-hotel box | **Yes on the page, realistic in 2–3 months**; the three-hotel box is uncertain | Rows 2 and 3. What decides the box was not tested. |
| "day long package resort near Dhaka", with price, with pool, for family | About #7 | **Realistic in 3–6 months** | Row 3. The pages in the top three today are rivals' dedicated day-long pages; Barnochata's is thinner and has no questions-and-answers. |
| "resort near Dhaka", "best resort near Dhaka for family" | About #7 | **Top five is realistic in 6–12 months; top three is possible but cannot be promised** | Rows 3 and 5. First place is held by a list article, so being *in that list* is worth as much as outranking it. |
| "resort near me" | About #9 | **Depends on where the searcher stands** | Row 2. Winnable for people in Savar, Ashulia, Uttara and Mirpur; not for someone in Gazipur. |
| AI assistants (ChatGPT, Gemini, Google AI answers, Perplexity) | Not named for general questions | **Reachable, mostly through row 5** | Assistants repeat the list articles, Tripadvisor and booking sites, and read the resort's own FAQ-style pages. ChatGPT leans on Bing, which does not appear to have indexed the site. A special "llms.txt" file does not help; Google has said so. |

Nobody can guarantee a Google position. What this plan does is close each gap between Barnochata and the pages now ranked above it.

---

## Part 4. Implementation guide for the coding agent

All paths are under `site/` unless stated. Cut every branch from `origin/main`. Byte savings and browser behaviours below are expectations to confirm in each pull request.

### 4.1 Rules that apply to every pull request

- **Release path:** branch → `npm run build && npm run check && npm test` → PR to `main` (merge without asking) → deploy to the preview Worker (`npx wrangler deploy -c wrangler.preview.jsonc`). **Production deploy only on the owner's explicit OK.** A production deploy ships everything merged since the last one, so the request for his OK must name every PR it includes. Commit before any deploy (`site/DEPLOY.md`).
- **Facts only.** Never invent a capacity, price, distance, time or policy. Anything not already in `content/*.yml` comes from `content/facts.yml` (see 4.5). If a fact is missing, leave the section out.
- **House rules** (`site/OWNER-GUIDE.md`, `03-redesign/PLAN.md`): never write "Gazipur" (add `গাজীপুর` to the forbidden list too); no superlatives ("best resort" is a forbidden string in `scripts/check.mjs`, as are "business centre", "guided tour", "lifeguard"); cottage Bangla names stay Latin until `title_bn` is filled, and `title_bn_pending` is never rendered; menu has no prices; meal clock times are not stated.
- **No rating markup.** No `aggregateRating` or `review` in JSON-LD (`src/lib/schema.ts:11-12`). A visible rating line is fine.
- **No inline scripts.** `scripts/csp.mjs:35` fails the build on any inline script that is not JSON-LD. Behaviour goes in `public/site.js`. New inline styles are hashed automatically.
- **No booking form or date picker.** the owner decided to keep WhatsApp, call and email.
- **Do not re-run** `scripts/images.mjs` or `scripts/galleries.mjs` over existing photos; add new outputs with additive scripts.

### 4.2 Pull requests, in order

PRs 3 and 4 are independent of 5 and can run in parallel. PRs 6–10 depend on 5.

| # | Scope | Main files | Acceptance checks to add or change |
| --- | --- | --- | --- |
| 1 | **Green baseline.** Page-size budget measured in brotli (≤ 12,000 bytes, 60,000 raw backstop; `/stay/shymoli-dipali/` is 40,933 raw but 7,547 brotli, so `npm run check` fails today for the wrong reason). One route manifest. Speed script fixed. | `scripts/check.mjs`, new `src/lib/routes.mjs`, `src/pages/sitemap.xml.ts`, `scripts/redirects.mjs`, `tests/pages.ts`, `scripts/lighthouse.mjs` (Chrome path from `CHROME_PATH` or auto-detect, `os.tmpdir()`, live URLs, add `lighthouse` and `chrome-launcher` to devDependencies), screenshot dir from a `SHOTS_DIR` env in `tests/matrix.spec.ts` and `tests/tiles.spec.ts` | `check` passes; dist HTML identical to `main`; per-page test loops split into one test per page |
| 2 | **Measurement.** Stop losing early taps; real-phone speed data; cleaner analytics start. | `public/site.js`, `Layout.astro` (`data-pt`), `content/legal.yml` | See 4.3 |
| 3 | **Design and conversion fixes.** | `Layout.astro`, `src/styles/*.css`, `Header.astro`, `Hero.astro`, `src/lib/content.ts`, `src/pages/gallery.astro`, new `src/components/Lightbox.astro`, `public/site.js`, `content/site.yml` | See 4.4 |
| 4 | **Speed fixes.** | `src/lib/desktop.ts`, `Hero.astro`, `Layout.astro`, `scripts/csp.mjs`, `DesktopImg.astro`, `src/pages/grounds.astro`, `src/pages/gallery.astro`, `scripts/desktop.mjs`, new `scripts/cards-avif.mjs` | See 4.6 |
| 5 | **Copy extraction and language plumbing, no Bangla pages yet.** | new `src/views/*View.astro`, new `src/lib/i18n.ts`, new `content/pages/*.yml`, `content/ui.yml`, `Layout.astro`, `Header.astro`, `Book.astro`, `src/lib/nav.ts` | First commit produces byte-identical dist HTML; every page still `lang="en"` |
| 6 | **On-page search pass.** | new `src/components/PageTitle.astro`, copy files, `content/galleries/*.yml`, new `src/lib/rich.ts`, `content/site.yml`, new `content/reviews.yml` | See 4.7 |
| 7 | **Structured data.** | `src/lib/schema.ts`, views, `content/rooms/*.yml` | See 4.8 |
| 8 | **New English pages and redirects.** | views, new `content/faq.yml`, `content/facts.yml`, `content/guides/*.yml`, `scripts/redirects.mjs`, `src/lib/nav.ts`, policies view | See 4.5 |
| 9 | **Bangla drafts, all unreviewed.** | `src/pages/bn/*`, `content/bn/**`, new `src/styles/bn.css`, `scripts/redirects.mjs` | See 4.9 |
| 10 | **Review sign-offs**, one content-only PR per page as the native speaker approves. | `content/bn/**` | Reciprocal hreflang check in `check.mjs`; sitemap has `xhtml:link`; mixed-in Bangla lines gone from that English page |
| 11 | **Image fingerprinting** (small gain, last). | new `scripts/fingerprint.mjs`, `package.json` build, `scripts/csp.mjs` | `/i/r/*` and `/i/gallery/*` responses are immutable; crawl spec green |

### 4.3 PR 2: measurement (`public/site.js`)

Problem: `gtag.js` loads on first touch or after 4 s. A WhatsApp tap in the first seconds leaves the page before the event is sent, so early enquiries are probably not counted. This is a hypothesis; the PR's tests prove or disprove it.

```js
function track(name, p, done) {
  p.transport_type = 'beacon';
  if (done) { var f = 0, go = function () { if (!f) { f = 1; done(); } };
    p.event_callback = go; setTimeout(go, 600); pending.push(go); }
  loadGa(); gtag('event', name, p);
}
// in the click handler:
// leaves = /^https?:/.test(href) && !link.target && button 0 && no modifier keys
if (leaves && !gaReady && !event.defaultPrevented) {
  event.preventDefault();
  track(name + '_click', p, function () { location.href = link.href; });
} else track(name + '_click', p);
```

- Do **not** delay `tel:` or `mailto:`; they do not unload the page.
- `s.onload` sets `gaReady`; `s.onerror` flushes `pending` at once, so ad-block users never wait.
- Classify by a `data-ev` attribute first, then the existing regexes. Add `email_click` for `mailto:` and `header` as a location for `.top`.
- `gtag('set', { page_lang: html.lang, page_type: html.dataset.pt })` before `config`.
- Load triggers: drop `scroll` (it starts a ~183 KB download while photos are loading). Keep `pointerdown` and `keydown` (through `requestIdleCallback`) and the 4 s path; a tracked click loads at once.
- Web Vitals: feature-detected `PerformanceObserver` for LCP, CLS and INP; on `visibilitychange` to hidden send one `web_vitals` event (`lcp_ms`, `cls_x1000`, `inp_ms`) if GA has started. This gives the first speed numbers from real phones in Bangladesh.
- Update the privacy wording in `content/legal.yml` in the same PR (it says the script loads on scroll).
- Tests: keep "no gtag request in the first 500 ms" and the 4 s test; scrolling alone does not load gtag; a `wa.me` click still navigates within 1 s when gtag hangs; a `tel:` click is not prevented; loosen `functional.spec.ts:80` to `expect.objectContaining({ location: 'quick_actions' })`.
- **Risk to test on real devices before production:** a navigation fired up to 600 ms after the tap may not hand off to the WhatsApp app in every browser. Test an Android phone, an iPhone and the Facebook in-app browser. If any fails, fall back to sending the event without delaying the navigation.
- Not code (the owner, in GA4 admin): mark `whatsapp_click` and `call_click` as key events; register the custom dimensions.

### 4.4 PR 3: design and conversion

- **WhatsApp message per page.** `content/site.yml` gets a `wa:` map (home, day, corporate, picnic, eat, location). New `pageWa(kind, locale)` in `src/lib/content.ts` replaces `homeWa` on those pages (today `/day/`, `/eat/`, `/grounds/`, `/contact/`, `/location/` and `/policies/` all send "I would like to book a stay"). Day and group messages should carry the same Dates / Guests / Name template as `roomWa()`.
- **Invisible buttons.** Add the existing `line` class to `.btn` in `src/pages/location.astro:25`, `policies.astro:47` and `404.astro:19` (white on paper is 1.06:1 today).
- **Dark mode.** `--leaf` and `--wa` are also backgrounds, so do not override them. Add `--leaf-ink` and `--wa-ink` (defaulting to the originals), use them for text (`.pr`, `.price`, `.tl time`, `.tl .t`, `.jumps a`, `.guide a`, `.quick a:first-child`) and lighten them in the dark block in `Layout.astro:45`. Prices are 2.2:1 on dark today. Fix the light-mode `a:focus-visible` ring at the same time.
- **Tap targets.** `.menu[open] a{min-height:44px;display:flex;align-items:center}`; breadcrumb links get an `::after` hit area.
- **Photo viewer.** Extract `src/components/Lightbox.astro` with previous and next buttons; `site.js` adds arrow keys and swipe. "Rest" tiles in `gallery.astro:155` link to `set.hero.avifLarge` (they open a 480px card today).
- **Home first screen.** A price line inside the hero ("Stays from BDT 10,500 with four meals · Day visits from ৳999").
- **Header "Enquire"** links straight to the page's WhatsApp message. **Desktop strip "Call"** shows the number (a `tel:` link does nothing on most desktops).
- `<meta name="theme-color">` light and dark pair.
- Tests: `/day/` and `/eat/` WhatsApp text is page-specific; axe run with `colorScheme: 'dark'`; menu links ≥ 44px; lightbox next and swipe; rest-tile href is the large file.

### 4.5 PR 8: new pages

Why these pages: the top organic results for the day-long searches are rivals' dedicated day-long pages (one of them a Bangla article), and Barnochata has no page at all for picnic, corporate or question-style searches.

- **Pages:** `/corporate/`, `/picnic/`, `/faq/`, `/guides/` index and `/guides/<slug>/` from `content/guides/<slug>.yml`.
  - `day-long-resort-near-dhaka`: all facts already in `content/day.yml`.
  - `weekend-at-barnochata`: facts already in the home "hour by hour" list and room files.
  - `how-to-get-to-barnochata`: blocked until the owner supplies routes (Part 5).
- **`/faq/`:** new `content/faq.yml`, each item tagged `page: faq|day|corporate|picnic`. Each question is rendered and marked up on exactly one address. The nine existing items and `faqSchema` **move** off `/policies/` (do not copy); `/policies/` keeps the rule text and links to `/faq/`. Aim the questions at what people search: price per person, what is included, couple policy, pool, children, distance, deposit.
- **Facts mechanism:** `content/facts.yml` with `known:` (value plus `source:`) and `needed:` (question, `value: null`). `fact(id)` returns undefined for null and the section is left out. Lint in `check.mjs`: copy for these pages contains no digits outside `{placeholders}`.
- **Redirects** (same PR as their targets; `check.mjs` fails on a missing target):

  | Old address | New target |
  | --- | --- |
  | `/blogs/travel-tips/weekend-getaways-…` | `/guides/weekend-at-barnochata/` |
  | `/blogs/travel-tips/planning-the-perfect-corporate-retreat-…` | `/corporate/` |
  | `/blogs/travel-tips`, `/blogs/*` | `/guides/` |
  | `/pages/faq` | `/faq/` |

  Do not reuse the old blog text: it claims a lap pool, solar lamps and a 1.5-hour drive, none of which the site states.
- **Navigation:** add FAQ to `src/lib/nav.ts`; link corporate, picnic and guides from the footer, `/day/` and `/grounds/`. Update the exact nav list in `tests/tiles.spec.ts`.

### 4.6 PR 4: speed

- **Hero preload.** The preload names the 800px file by plain `href` while the `<source>` offers 800w and 1100w at `sizes=100vw`, so a 412px phone at 2× already needs 824px and fetches the 1100px file as well. Add `heroSources(photo, { portrait })` to `src/lib/desktop.ts`; `Hero.astro` renders `<source>` tags and `Layout.astro` renders preloads from the same list, using `imagesrcset` and `imagesizes` with exclusive `media` ranges and no `href`. Trim the `/` `Link` header in `scripts/csp.mjs:117` and delete the stale `_headers` template in `scripts/images.mjs:189-207`.
- **Grounds.** Add a 600px rung to the three grounds jobs in `scripts/desktop.mjs`; `DesktopImg.astro` gets a `phoneMax` prop emitting `<source media="(max-width:599px)" type="image/avif">` with 400w and 600w only (phones get 125–139 KB files today).
- **Gallery.** Phones never receive the existing `-400.avif` files because the AVIF `<source>` is gated to 600px and up; add an ungated one. For the 12 "rest" tiles add `scripts/cards-avif.mjs` writing `src/generated/cards.json`.
- **Pre-loading the next page.** The live site already sends `Speculation-Rules: "/cdn-cgi/speculation"` (Cloudflare Speed Brain). Verify it in DevTools and document it in `DEPLOY.md`; add nothing unless it is absent.
- Tests: exactly one hero file fetched per page on every phone profile; `desktop-images.spec.ts:38` regex becomes `-(400|600)\.`; phone gallery tiles are AVIF.

### 4.7 PR 6: on-page search pass

- **Headings.** The house style removed "resort near Dhaka" wording from headings; the goal is now ranking. Resolution: keep the display line and put one honest keyword line above it inside the same H1. New `src/components/PageTitle.astro`:
  `<h1 class="ttl"><span class="kw cap">{kw}</span><span class="stair">{display}</span></h1>` with `.ttl{margin:0;font:inherit}.ttl span{display:block}`.
  Examples: home "Garden resort near Dhaka · Zirabo, Ashulia, Savar" above "Ten acres of garden"; room pages "{kind} near Dhaka". One location phrase, no superlatives.
- **Lints in `check.mjs`:** exactly one `<h1`; title ≤ 60 characters (today 65–80 on ten pages); description 70–155; both unique.
- **Photo descriptions.** `src/pages/stay/[slug].astro:24` uses the first word of the room name for every photo. Use `item.alt` from `content/galleries/<slug>.yml` and write what is visible in each photo (open each file). Lint: unique within a page, at least three words.
- **Links between pages.** `siblings(slug, rooms.length - 1)` so each room links to all others; new `src/lib/rich.ts` turns `[text](/path/)` in YAML into links, used in `eat.yml` and `grounds.yml`.
- **Trust line.** `content/site.yml` gets `google_rating`, `google_reviews`, `google_listing` and a dated `google_rating_checked` comment (4.2 and 1,204 on 16 Nov 2026). Render on the home facts row and beside `Book`, with `data-ev="reviews"` so `site.js` does not count it as a directions click.
- **Guest quotes.** `content/reviews.yml` with `{ text, source, month, lang, approved }`; the block renders only approved quotes and emits no schema.

### 4.8 PR 7: structured data (`src/lib/schema.ts`)

- `resortSchema`: `image` array, `logo`, `sameAs` moved to `site.yml` and including the Google Maps listing URL, `ContactPoint.hoursAvailable` 08:00–22:00, `openingHoursSpecification` only if the owner supplies hours.
- `webSite()` on home and `webPage(path, title, locale)` on every page with `inLanguage`.
- `restaurantSchema()` on `/eat/` (`servesCuisine`, capacity 60, `hasMenu`, `containedInPlace`; no hours).
- `roomSchema`: `image` array, `amenityFeature` from `details.amenities`; `occupancy` and `bed` only from new structured fields in `rooms/<slug>.yml`, never parsed from free text.
- `faqSchema` on `/faq/` and `/day/` with different questions. Expect no visible snippet; the value is machine-readable answers for AI assistants.
- Guard in `check.mjs`: all JSON-LD parses; no `aggregateRating` or `review` key.

### 4.9 PRs 5, 9 and 10: Bangla

- **Architecture: one view per page with a `locale` prop.** Today's page bodies move to `src/views/<Name>View.astro`. `src/pages/day.astro` becomes `<DayView locale="en" />` and `src/pages/bn/day.astro` becomes `<DayView locale="bn" />`. Bangla files hold copy only, never markup, so the two languages cannot drift.
- **`src/lib/routes.mjs`** is the single list of routes: `{ key, locale, path, hasBn, reviewed, indexable, alternates }`. It feeds the sitemap, `scripts/redirects.mjs`, `tests/pages.ts` and `scripts/lighthouse.mjs`.
- **`src/lib/i18n.ts`:** `useLocale(locale, pageKey)` returns `{ t, href, money, num, wa }`.
  - `t(key)` reads `content/pages/<key>.yml` or `content/bn/pages/<key>.yml`; a missing Bangla key **fails the build**, never falls back to English.
  - `href(path)` returns the `/bn/…` address only when that page exists and is reviewed.
  - `money()` and `num()` in Bangla use a fixed digit map so Windows and Linux builds match.
- **Facts are never duplicated** in Bangla files; copy uses `{placeholders}` filled from `site.yml`, `day.yml` and `rooms/*.yml`.
- **Digits:** prices, percentages and counts in Bangla digits; phone, WhatsApp and bKash numbers stay Latin (they are dialled or pasted).
- **Type:** new `src/styles/bn.css`, added by `Layout.astro` only for `bn`. Under `:lang(bn)` override `.stair`, `.h2` and `.cap` to `var(--bn)`, `letter-spacing:0`, line-height about 1.35 (uppercase and tight leading break Bangla).
- **Gating.** Each Bangla file starts `reviewed: false`. Unreviewed pages are built, carry `noindex,follow` and a one-line "draft translation" banner, are left out of the sitemap, get no hreflang and are not linked from English pages. Flipping to `reviewed: true` (PR 10) adds the page to the sitemap with `xhtml:link` rows, turns on reciprocal `hreflang` (en, bn, x-default), shows the language switch and removes the mixed-in Bangla paragraphs from the matching English page.

```astro
// Layout.astro (new props: locale, pageKey, pageType)
const r = route(pageKey, locale);                  // from routes.mjs
const robotsFinal = r.indexable ? robots : 'noindex,follow';
<html lang={locale} data-ga={site.ga} data-pt={pageType}>
{r.alternates && <>
<link rel="alternate" hreflang="en" href={r.alternates.en}>
<link rel="alternate" hreflang="bn" href={r.alternates.bn}>
<link rel="alternate" hreflang="x-default" href={r.alternates.en}></>}
<meta property="og:locale" content={locale === 'bn' ? 'bn_BD' : 'en_GB'}>
```

- **Redirects.** In `scripts/redirects.mjs` delete `add('/bn', '/')` (its `/bn/ → /` line would hide the new home page), point `/bn-bd` at `/bn/`, and build the trailing-slash list from `routes()`. New guard in `check.mjs`: no exact redirect may match a built page.
- **Tests for PR 9:** Bangla pages have `lang="bn"`, `og:locale` `bn_BD`, `noindex`, no canonical; none in the sitemap; no hreflang anywhere; `title_bn_pending` strings absent from dist; `/bn` returns 301 to `/bn/`.

### 4.10 Verification for the whole programme

1. Each PR: `npm run build`, `npm run check`, `npm test` in `site/`; then compare the preview Worker by eye on a phone.
2. After each production deploy: rebuild `main` and compare every file in `dist/` with the live site (method in `site/DEPLOY.md` and the project memory `prod-drift-check`); `npx wrangler deployments list --name barnochata` must match the commit.
3. Search Console: submit `sitemap.xml` after PRs 8 and 10; inspect each new address.
4. Results are judged **search by search** on position (list in Part 1), on `whatsapp_click` and `call_click` per month once PR 2 has run for 30 days, and on the Google Maps numbers the owner exports. Raw click totals are confounded by the site move and the season.

---

## Part 5. Checklist for the owner and resort staff

### This week

1. **Export the Google Business Profile performance report** (last six months: searches, views, calls, direction requests, website clicks). This is the baseline for row 2.
2. **Google Business Profile:**
   - Name exactly "Barnochata Resort", one phone (01700-000002), website `https://barnochata.com/`.
   - See whether the profile lets you enter room rates, and enter them if it does. Whether a price helps the resort into the three-hotel box is untested.
   - Fill every hotel attribute that is true: pool, children's pool, restaurant, parking, Wi-Fi, air conditioning, family-friendly.
   - Add the day-long package as a service, with the ৳999 price and a link to `/day/`.
   - Add ten new photos now and a few every week; post an update weekly.
3. **Reviews.** Reply to every new review within two days, and work back through the most recent fifty. Ask every departing guest: a QR card at reception and a WhatsApp follow-up with the direct review link. Aim for 30 or more new reviews a month. Do not offer rewards for reviews; Google forbids it. At 4.2 the resort matches or beats the Savar rivals shown beside it (3.9–4.2), but the resorts that win the "near Dhaka" searches show 4.3–4.8.
4. **Bing.** Sign up for Bing Webmaster Tools (it can import from Search Console) and claim Bing Places. ChatGPT's search leans on Bing.
5. **Cloudflare dashboard.** Check that the setting that blocks AI crawlers is off, otherwise assistants cannot read the site.
6. **GA4 admin.** After PR 2 is live, mark `whatsapp_click` and `call_click` as key events.
7. **Search Console.** On 30 November, compare positions for the searches in Part 1 with 9 November. Daily appearances dropped by about a third in the first five days after launch; this needs watching. Also open the Core Web Vitals report: it is the only real-phone speed data that exists today.
8. **One speed check from Bangladesh.** On a phone on a local mobile network, open `https://barnochata.com/cdn-cgi/trace` and note the `colo=` line. `DAC` means the site is served from Dhaka; `SIN` or `BOM` means that network is routed through Singapore or Mumbai.

### This month

9. **Get into the lists that rank first.** In order of how often they appeared in the results checked: vromonguide.com (the resort is in its Savar and Ashulia article; check its main "20 resorts near Dhaka" list, which ranked first), sharetrip.net, tripsilo.com, The Daily Star Bangla, then The Business Standard, UNB, Prothom Alo, bdnews24 and ITV. Send a one-page fact sheet, photos and current prices, and offer a hosted visit. Bangla Tribune reportedly already lists the resort.
10. **GoZayaan.** The resort is already listed there. Check that its prices, photos and description are current.
11. **Tripadvisor.** Claim or create the free listing.
12. **Fix wrong listings.** Several directories give other names ("Barnochata Picnic Spot & Resort", "Events & Resort"), old phone numbers, or invented features ("sea view", "infinity pool", "water park"). Ask each to correct or remove.
13. **Videos.** Vlogs rank on these searches, and several about Barnochata quote old prices (BDT 1,500 day-long, BDT 4,000 night stay). Invite two or three vloggers back for an updated video.
14. **Bangla sign-off.** Name a native speaker to approve each Bangla page before it is made visible to Google.

### Facts the coding agent needs before writing the new pages

- **Corporate:** maximum headcount for a day event; conference area capacity, size, open or enclosed, air conditioning; projector, screen, sound, microphones; backup power; pricing beyond ৳3,000 per person, minimum numbers, whole-resort hire; invoicing and payment terms; car and bus parking; permission to name the ten client companies.
- **Picnic and school trips:** largest group; student rates; outside food or own cook; music policy and hours; pool arrangements for large groups; seasonal or weekend pricing.
- **FAQ:** pool hours and supervision; exact documents couples must show; alcohol, pets and outside-food rules; payment methods; refund method and timing; the 80% cancellation window (still unconfirmed).
- **Directions:** routes from Uttara, Mirpur and the airport with roads, landmarks, distance, off-peak and peak minutes; public transport and ride-hailing; parking; gate hours; "about an hour" or 1.5 hours.
- **Reviews:** five to ten guest quotes with permission, and how to attribute them.
- **Rooms:** total number of rooms (the data says 7, which is room types); standard occupancy and bed type per room.
- **Hours** as shown on the Google listing.

### Decisions left open

- **Keyword headings.** The earlier house style removed "resort near Dhaka" wording from headings on purpose. This plan puts one plain location line back above each display heading (4.7). Say no if the look matters more than the ranking.
- **Showing a Google rating and guest quotes.** The earlier design notes advised against review widgets. This plan adds one text line and a few quotes, with no widget (4.7).
- **Booking.com or Agoda (row 7).** These are sources AI assistants quote, and they can put a price beside the resort on Google. They cost commission and daily availability upkeep. The benefit was not estimated.
- **Star ratings in Google results.** One rival shows review stars under its result by marking its day package as a "Product" with a rating. Copying a Google rating into the site's code breaks Google's rules. The compliant route is to collect reviews on the site itself first. Not recommended now.
- **Draft Bangla pages on the live site.** The guide keeps them reachable by address but hidden from Google until approved. The alternative is preview-only.
