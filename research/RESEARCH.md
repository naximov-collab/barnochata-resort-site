# Conversation research (copied into the repo)

This folder holds conversation research that otherwise lived only in Cursor canvases. Facts below are taken from those canvases and from `00-README.md`, `02-web-extract/inventory.md`, `03-redesign/PLAN.md`, and `03-redesign/COMPETITION.md`. Nothing here is a production rebuild.

Canvas copies (open in Cursor):

- [`barnochata-cloudflare-cost.canvas.tsx`](barnochata-cloudflare-cost.canvas.tsx)
- [`barnochata-rebuild-plan.canvas.tsx`](barnochata-rebuild-plan.canvas.tsx)

If a canvas and `03-redesign/PLAN.md` disagree, trust `PLAN.md`.

---

## Shopify vs Cloudflare cost

Source: cost canvas, prices in USD from official Cloudflare docs (August 2026). Traffic window: Cloudflare unique visitors, 19 Jul–17 Aug 2026.

| Figure | Value |
| --- | --- |
| Expected Cloudflare / year | $0 |
| Realistic Cloudflare range | $0–$60 |
| Current Shopify / year | $230 |
| Likely annual saving | ~$230 |

Most likely case in that canvas: a static Cloudflare Pages rebuild with Free DNS, Free SSL, and WhatsApp or email contact costs **$0 per year**. Average traffic sits far under Free-tier limits that would bill. Buying Pro ($240/year) would erase the Shopify saving.

Three scenarios recorded there:

- **A · Minimum viable — $0.** Free DNS + Pages. Images on Pages or R2 Free (10 GB). Contact via WhatsApp / `bookings@` email. Email Routing inbound is free. Best fit for how the live site already books.
- **B · Comfortable — $0, or $60.** Same as A, plus a Free Worker or Pages Function for a contact form and redirects. Optional Workers Paid ($5/mo, $60/year) only if outbound Cloudflare mail is wanted.
- **C · Keep commerce — $0–$60 + extras.** Cloudflare still hosts the site. Checkout, rooms inventory, and payments are extra third-party bills — not Cloudflare.

The live site already routes bookings to `bookings@example.com` and WhatsApp `01700000001`. Cloudflare can replace the $230 hosting line; it cannot replace checkout, inventory, or payment apps by itself.

barnochata.com already has Cloudflare in front of Shopify (Free DNS / proxy or Web Analytics — not paid Pages). Treat current Cloudflare as Free unless a bill says otherwise.

---

## Traffic

Source: unique-visitors CSV · 19 Jul–17 Aug 2026 (30 days). Daily unique visitors, not billed Workers requests.

| Figure | Value |
| --- | --- |
| Average uniques / day | 63 |
| Median / day | 66 |
| Min–max / day | 18–124 |
| Sum of daily uniques | 1,901 |

The 30-day sum is unique-visitor-days, not 1,901 distinct people. A reasonable monthly unique-people range recorded in the canvas is about 1,200–1,600. Annualized unique-visitor-days at the current average are about 23,100. 19–31 Jul averaged 61/day; 1–17 Aug averaged 65/day. Four days exceeded 100 (29–30 Jul, 3 Aug, 17 Aug); four days fell under 30.

Weekday averages in that file: Sun 66, Mon 73, Tue 50, Wed 57, Thu 79, Fri 50, Sat 65. Thursday is highest; Friday and Tuesday are lowest. Weekends look like ordinary weekdays. One month cannot show true resort seasonality.

That volume is a quiet brochure site. Pages static assets are unmetered. Peak-day Functions were modelled at ~40 vs the Workers Free cap of 100,000/day.

---

## Extract inventory

Fetched / organised 18 August 2026. Shop: **Barnochata Resort** on `7dfb70-3.myshopify.com` (created 2023-12-29). Live domain: https://barnochata.com.

**Admin export (`01-shopify-export`) includes:** Dawn theme; 7 products + 104 product images; 19 pages; 4 Travel Tips articles + empty News blog; 194 Content Files; menus; 3 redirects; Matrixify sheets for products, collections, files, translations *keys*, shop, activity; theme settings. Customer and order extracts exist locally and were **not** pushed (see root README).

**Missing / incomplete in the Admin drop (do not invent):** translation *values* (no Bengali strings; theme language selector off); Shopify Policies as an Admin file; metafields / metaobjects content (empty sheet); apps / booking widgets; discounts, companies, payouts, draft orders exported but empty.

**Public web extract (`02-web-extract`):** 46–50 HTML pages; 7 products in catalog JSON (AkashMoni 20k, Shornali 20k, Banalota/Nilanjona 12.5k, Shymoli & Dipali 12k, Sreenagor/Mitali 10.5k BDT); 1 collection (Accommodation); ~248 CDN images + 44 CSS files; sitemaps. Bengali on the live site is thin (footer line plus some image alts). `/bn` and `/bn-bd` 404. `?locale=bn` still serves English.

---

## IA / plan

Durable source: [`03-redesign/PLAN.md`](../03-redesign/PLAN.md). Status: for approval, not a production site. Host: Cloudflare Free (Pages + DNS + Email Routing). No Shopify checkout. No paid CMS.

**v1 primary pages:** Home `/`, Stay `/stay` + one page per room, Eat `/eat`, Grounds `/grounds`, Visit `/visit`, plus short `/privacy` and `/terms`. Main nav: Stay · Eat · Grounds · Visit + persistent WhatsApp. No blog in v1 nav. No cart.

**Booking:** WhatsApp + email. Canonical number **01700000001** (`+880 1700 000001`). 50% deposit to hold; bKash 01700000004. The site starts the conversation; staff confirm dates and deposit.

**Languages:** English primary + key Bangla moments (hero, room signs, Visit, footer). No `/bn` switcher in v1.

**Maintain:** Markdown in a `content/` folder; Astro static to Pages after a design direction is chosen. Production Astro has not been started.

---

## Competition notes

Source: [`03-redesign/COMPETITION.md`](../03-redesign/COMPETITION.md), live pages reviewed 19 Aug 2026.

Bangladesh set (Grand Sultan, Sayeman, Sea Pearl, Chuti, Dhaka chain hotels): steal named rooms, a visible phone, time-from-Dhaka on the first screen, and large quiet photography. Avoid WordPress “5-star” gold, SEO “best resort near Dhaka” titles, amenity icon farms, review carousels, fake availability calendars, and claiming luxury and budget in the same breath.

Global craft (Aman, Six Senses, COMO, Singita): photography as the luxury, one persistent reserve action, human enquiry rather than supermarket checkout, separate mobile composition. Do not steal GSAP/Lenis/video backgrounds.

IA conclusion in that note: research does not demand a new primary page. v1 stays five pages + rooms.

---

## Four design directions

Same facts, four layout languages. Open [`03-redesign/mockups/index.html`](../03-redesign/mockups/index.html). Names below follow `PLAN.md` (the rebuild-plan canvas labels A “Quiet estate”).

| | Name | Desktop | Mobile |
| --- | --- | --- | --- |
| A | Quiet atelier | Split hero, glass nav, 12-col houses | Full-bleed + stacked plates |
| B | Tropical modern | Viewport hero, horizontal room runway | Vertical stills, fat WhatsApp |
| C | River light | Bilingual + bento grid | Snap tiles, BN + EN CTAs |
| D | Night arrival | Gold frame, 3-col film grid | Stacked dusk, gold fill CTA |

Approve one (or a hybrid) before any production build.
