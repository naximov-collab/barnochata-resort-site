# Barnochata.com — rebuild plan

**Status:** for approval. This is the plan, not the production site.  
**Sources:** live copy and photos from `01-shopify-export` and `02-web-extract` (18–19 Aug 2026).  
**Host:** Cloudflare Free (Pages + DNS + Email Routing). No Shopify checkout. No paid CMS.  
**Review the plan visually:** open the canvas beside chat (`barnochata-rebuild-plan.canvas.tsx`).  
**Choose a look:** open `mockups/index.html`, then review **full desktop window and** `Ctrl+Shift+M` at 360–390px. Notes: `COMPETITION.md`.  
**Visual bar (Aug 2026):** mockups remade for 2026 luxury-web craft (desktop cinema, separate mobile). IA unchanged — research did not require a new primary page.

---

## North star

Barnochata is a **small garden resort** — 7 rooms, a restaurant, ten acres in Yarpur, Zirabo, Savar. Guests are booking a weekend or a day out from Dhaka, mostly on a phone, often on ordinary 3G/4G (not only Gulshan 5G).

The new site must:

1. Feel excellent on a **360–390px phone** first.
2. Stay **light** on a slow mobile connection.
3. Speak **Bangladesh** — BDT, WhatsApp, bKash, Bangla where it helps, luxury that still feels like home.
4. Look **current**, not generic template, not neon-startup, not a cluttered brochure.
5. Be **maintainable by the owner** without a developer for prices, photos, and copy.

Match what a resort guest already expects (rooms, photos, food, grounds, how to book, trust, location) — then elevate the craft.

---

## What the live site is today

Shopify Dawn shop on `barnochata.com`, Cloudflare already in front. Booking is **not** the cart: guests write WhatsApp `01700000001` or `bookings@example.com`. Prices are overnight packages in BDT, meals included.

**Rooms (public prices)**

| Room | What it is | BDT / night |
| --- | --- | ---: |
| AkashMoni Cottage | Newest family cottage, 2 bedrooms | 20,000 |
| Shornali Private Cottage | Entire cottage, 66 m², private garden | 20,000 |
| Banalota Sheen & Shondha Matoti | Traditional cottage suites | 12,500 |
| Nilanjona & Noyontara | Modern cottage suites | 12,500 |
| Shymoli & Dipali | Pool cottage suites, 24 m² | 12,000 |
| Sreenagor Kothir | Japanese-inspired suites | 10,500 |
| Mitali Rooms | Double / twin above the restaurant | 10,500 |

Welcome drinks and **four meals** (breakfast, lunch, evening snacks, BBQ dinner) are included. Check-in 12:00 / check-out 11:00. VAT in; 5% service charge extra.

**What is thin or duplicated today**

- Admin page bodies for Gardens, Restaurant, FAQ, Contact, Packages, Facilities, Services are **empty**. Real copy lives in theme JSON + live HTML.
- `/pages/rooms-and-suites` is leftover Dawn placeholder (“Tell your brand’s story through images”).
- Rooms exist twice: a collection *and* a page.
- Restaurant is split into **10 extra menu URLs**.
- Facilities and Services overlap (pool, fields, events).
- News blog is empty. Travel Tips has 4 posts (SEO-ish, thin).
- Cart, search, customer account exist because this is Shopify — they do not help a guest book.
- Bengali is one footer line plus some image alts. `/bn` 404s. There is no translation file.
- Contact page WhatsApp is typed `017000000001` (extra 0). Header/footer use `01700000001`. **Use 01700000001** (`+880 1700 000001`).
- Live copy is stuffed with “best resort near Dhaka / Gazipur / Savar” SEO. Tighten for humans; keep a few honest location phrases for search.

**Keep, do not invent**

- Address: Yarpur, Zirabo, Savar, Dhaka.
- 45 minutes from DAC, about 1 hour from central Dhaka.
- Phones (8am–10pm): 01700-000005 … 01700-000003. Feature 01700-000002 / 01700-000003 as today.
- bKash merchant: 01700000004. 50% deposit to hold a date.
- Cards accepted at the resort.
- Corporate logos already on the site (PRAN-RFL, Unilever, Prime Bank, etc.) — use as trust, not a carousel that auto-plays.

---

## Information architecture (opinionated)

Cut the shop. Keep the resort.

### Proposed primary pages (v1)

| New page | URL | Replaces |
| --- | --- | --- |
| Home | `/` | Homepage (rewritten, not a product slider) |
| Stay | `/stay` | Collection + empty Rooms page |
| One page per room | `/stay/akashmoni` … `/stay/mitali` | 7 Shopify products |
| Eat | `/eat` | Restaurant + 10 menu pages |
| Grounds | `/grounds` | Gardens + Facilities + most of Services |
| Visit | `/visit` | Contact + Packages + FAQ booking rules |
| Privacy / Terms | `/privacy`, `/terms` | Shopify policy pages (rewrite short, Bangladesh-real) |

**Main nav (phone):** Stay · Eat · Grounds · Visit + a persistent **WhatsApp** action.  
Four words. No mega-menu. No “Blog” in v1.

### What we merge or cut

| Current | Decision | Why |
| --- | --- | --- |
| `/collections/accommodation` | → `/stay` | One rooms list is enough |
| `/pages/rooms-and-suites` | **Cut** | Empty placeholder |
| `/products/room-1` | → `/stay/mitali` + redirect | Handle is a leftover |
| `/pages/starters` … 9 other menu URLs | **Fold into `/eat`** | Ten pages for a 60-seat kitchen is shop-think |
| `/pages/the-grounds` + `/pages/facilities` | **Merge → `/grounds`** | Same story: land, pool, play, lake, fields |
| `/pages/services` | **Fold** | Airport transfer + corporate + festivals belong on Visit / Grounds, not a stock-photo page |
| `/pages/day-visits` | **Fold into `/visit`** | Day/group packages are a booking conversation, not a shop category |
| `/pages/faq` | **Fold into `/visit`** | Four real answers; do not make guests hunt |
| `/pages/pages` (legacy) | **Redirect home** | Duplicate |
| Travel Tips (4 posts) | **Park for later** | Keep the files; do not launch a blog nav |
| `/blogs/news` | **Cut** | Empty |
| Cart, search, account, collections index | **Cut** | No commerce |
| Email subscribe (Shopify) | **Cut in v1** | Needs a list tool they do not have; WhatsApp is the channel |
| Video tour | **Poster only in v1** | Full video is heavy; link later if they host a compressed file |

### Redirects (must ship with v1)

Old Google/WhatsApp links must not 404. Cloudflare Pages `_redirects` (or a tiny `_redirects` file) for:

- `/collections/accommodation` → `/stay`
- `/products/akashmoni` → `/stay/akashmoni` (and the other 6 handles)
- `/products/room-1` → `/stay/mitali`
- `/pages/restaurant` + menu URLs → `/eat`
- `/pages/the-grounds`, `/pages/facilities`, `/pages/services` → `/grounds`
- `/pages/contact`, `/pages/faq`, `/pages/day-visits` → `/visit`
- `/blogs/*` → `/` or `/grounds` until a notes section exists
- `www` → apex (already true)

Three existing Admin redirects that pointed at the homepage can stay as-is unless we know better targets.

---

## What each page contains

Imagery listed below is from their library (`01-shopify-export/files/content-files/` and room folders). Prefer those masters, export WebP/JPEG at the sizes in the performance budget — do not ship HEIC.

### Home `/`

**Job:** one screen to understand the place; two taps to a room or WhatsApp.

1. **Letterhead / header** — logo (treat the red mark small; it is loud), four links, WhatsApp.
2. **Hero** — one photograph, one line of English, one line of Bangla (the existing footer line is enough).  
   *Photo:* pool in trees (`resort-near-dhaka-outdoor-pool-lush-greenery-bangladesh`) **or** hedge path (`IMG_5673`) **or** lawn (`lush-green-lawn`). Not a slider.
3. **Promise (short)** — Ten acres. Seven cottages. Four meals. Less than an hour from Dhaka.  
   Tighten today’s “Discover Serenity / Nature’s Luxurious Embrace” — keep the feeling, drop the brochure stack.
4. **Rooms teaser** — all 7, each with one photo, short name, BDT price, link. Order by how they sell, not alphabet: AkashMoni, Shornali, Shymoli & Dipali, Banalota, Nilanjona, Sreenagor, Mitali.
5. **Grounds + food** — two frames: gardens/pool and dining hall. Links to Grounds and Eat.  
   *Photos:* pond or banyan; `resort-indoor-dining-hall` / `IMG_5667`.
6. **Trust** — 6–8 client marks (static row, no marquee). “Teams from PRAN-RFL, Unilever, Prime Bank and others have stayed.”
7. **Book strip** — WhatsApp + email + the 50% deposit / bKash one-liner.
8. **Footer** — address, phones, Bangla line, legal.

**Do not put on home:** newsletter, video autoplay, “1 / of 6” carousels, duplicated room cards.

### Stay `/stay`

**Job:** compare rooms on a phone without pinching a Shopify grid.

- Intro: overnight rate includes welcome drinks and four meals.
- Seven room rows: photo, Bangla name if they have a sign (শর্ণালী, বর্ণচ্ছটা rooms), English name, one sentence, size / beds, **BDT price**, link.
- Extra-adult and child rules once at the bottom (not copied seven times).
- WhatsApp: “Ask which cottage is free those dates.”

### Room `/stay/{slug}` (mockups use AkashMoni)

**Job:** enough photos and facts to decide, then book that room.

1. Name + type line (“Family cottage · 2 bedrooms”) + **BDT 20,000**.
2. 4–6 photos, first one eager, rest lazy. AkashMoni: exterior `IMG_5598`, bedroom `IMG_5557`, sitting `IMG_5549` / `IMG_5552`, tea tray `IMG_5564`. Do not dump all 18.
3. The paragraph they already have, tightened (newest cottage, greenest corner, balcony + veranda, bird-watching).
4. Facts: beds, bathrooms, size, view, included meals.
5. Amenity chips (AC, Wi-Fi, TV, kettle, locker, mini fridge, shower, hair dryer) — not HTML tables.
6. House rules: check-in/out, no smoking, children, extra adult **BDT 2,500** on this room (others are 3,000 — keep per-room).
7. **Book this cottage** — WhatsApp with a prefilled message naming the room; email fallback.
8. Three sibling rooms (not “related products”).

### Eat `/eat`

**Job:** prove there is a real kitchen, not a PDF.

- Hero: dining hall.
- Short pitch from live copy: traditional Bangla, Chinese/Thai, barbecue; seating for ~60; room service to cottages; vegetables from the garden behind the kitchen.
- Two menus as **one page with jump links**: Bangla (rice & biryani, fish & meat, bhorta, pitha) and Chinese/Thai (starters, soups, grill, mains). Names only unless they later add prices.
- Photo of grounds/garden produce (`Freshly_Harvested_Organic_White_Radishes…`) if it still looks appetising after crop.
- CTA: day visitors eat here too — WhatsApp for a table / day package.

### Grounds `/grounds`

**Job:** make the ten acres feel real.

Sections, each with one photo and a short paragraph (from Gardens + Facilities):

| Section | Photo to use |
| --- | --- |
| Gardens / estate story (family estate → resort) | Lawn, hedges, or pond |
| Pool + jacuzzi (1.2 m slope, kids’ pool, LED at dusk) | Pool / jacuzzi lounge |
| Playground | `Colorful_Kids_Playground…` / `IMG_5701` |
| Lake + platform (fishing, winter birds) | Pond / lake frames |
| Playing fields + centuries-old banyan | `ancient-banyan-tree…` |
| Vegetable garden + rice paddy beyond the wall | Harvest / garden |
| Library cottage, boutique + tea room | `IMG_0027`, `IMG_5659` |
| Conference shade / festivals | Only if they have a real photo — **do not** use the stock Edison-bulb or airport images on this page |

Airport transfers and corporate offsites: a short note + “arrange on WhatsApp”, not stock photos of planes and Post-its.

### Visit `/visit` (the conversion page)

**Job:** a guest who is ready can book in under a minute.

1. **How to book** — 3 steps (see Booking below).
2. **WhatsApp** (primary), **email**, phones with hours.
3. **Where** — Yarpur, Zirabo, Savar. 45 min DAC / ~1 hr Gulshan–Motijheel traffic-depending. Embed **one** Google Maps iframe *or* a static map image + link (iframe is heavier; prefer a static crop + `maps` link on v1).
4. **Day & group packages** (from `/pages/day-visits`): hours 9am–6pm; what’s included; the real BDT fees. Label clearly as *day visit*, not overnight.
5. **Deposit & cancel** (from FAQ): 50% to hold; bKash 01700000004; 7 days 100% / 72h 80% / later none.
6. **Ask us** — one line that they reply in Bangla or English.

### Legal (short)

Rewrite Privacy/Terms for a static brochure + WhatsApp booking. Do not paste Shopify’s GDPR-shipping novel. Refund rules live on Visit; Terms can point there.

---

## Booking model (v1)

**WhatsApp + email. No cart. No Shopify. No booking engine.**

They already take a 50% deposit by bKash or in person, and cards at the resort. The website’s job is to **start a conversation with the right facts**, not to charge a card.

### How the CTA works on a phone

1. A **visible WhatsApp control** on every page — header on desktop, **sticky bottom bar on phone** (thumb reach, 48px tap height, never hidden behind a cookie wall).
2. Tap opens `https://wa.me/8801700000001?text=…` (official WhatsApp click-to-chat). Prefill in English + a Bangla greeting:

   > আসসালামু আলাইকুম, I would like to book **AkashMoni Cottage**.  
   > Dates: ____ to ____  
   > Guests: __ adults, __ children  
   > Name:

   On Home / Visit, omit the room name so they can ask.
3. Secondary: `mailto:bookings@example.com` with the same fields in the subject (“Booking enquiry — Barnochata”).
4. Show the number as text (`01700-000001`) so a guest can save the contact if WhatsApp deep link fails on an old phone.
5. After they write, **staff confirm dates + deposit** the way they do today. The site does not pretend inventory is live.

### What we will not add in v1

Calendars that lie, “Book now” that goes to checkout, Facebook chat widgets, Call Rail, or a third-party hotel engine (expensive, English-first, poor BD payments).

---

## Languages

**English primary + key Bangla. Not a fake bilingual site.**

Why not full Bangla in v1: there is no translation memory, the theme locale is off, and a half-translated luxury site feels cheaper than an honest English site with Bengali hospitality. Many booking guests (Dhaka families, corporates) are comfortable in English *and* want to see বর্ণচ্ছটা.

**Do in v1**

| Where | Bangla |
| --- | --- |
| Logo / wordmark | বর্ণচ্ছটা already on the mark — keep it |
| Home hero | The line they already use: *প্রকৃতির মনোরম পরিবেশ উপভোগ করতে চাইলে বর্ণচ্ছটা রিসোর্ট আপনাদের জন্য।* |
| Room names | English + Bangla where the cottage has a sign (e.g. শর্ণালী) |
| WhatsApp button | “WhatsApp” is understood; optional subtitle *মেসেজ করুন* |
| Visit page | One short Bangla block: how to book, deposit, address |
| Footer | Keep the existing sentence |
| `html lang="en"` | Plus `lang="bn"` on Bangla strings |

**Do not in v1**

- `/bn` routes, language switcher, or machine-translated menus.
- Bangla webfonts (heavy). Use the phone’s **Nirmala UI / system Bangla**.

**Later:** a real bilingual pass on Home, Stay, Visit only (the pages that convert). Eat menus can wait; dish names are already mixed.

---

## Performance budget (slow BD mobile)

Target: **usable on ~1.5–4 Mbps, mid-range Android**.

| Asset | Budget |
| --- | --- |
| Homepage HTML + CSS | **≤ 25 KB** uncompressed combined (aim 12–18 KB) |
| JS | **0 KB** on Home if possible; ≤ 2 KB if a WhatsApp helper is needed |
| Web fonts | **0 files** preferred (system stack). If they insist on a face later: one family, two weights, `unicode-range` subset, `font-display: swap`, ≤ 30 KB |
| Hero image | **≤ 90 KB**, ≤ 1400px on the long edge, WebP (JPEG fallback). One hero only |
| Other images | Lazy-load; 70–110 KB for full-bleed, 25–45 KB for room cards |
| First view (Home) | **≤ 280 KB** over the wire including hero |
| LCP | Hero image + heading; no font-block flash |
| Requests on first paint | HTML + 1 CSS + logo + 1 hero. Everything else below the fold |

**Rules**

- No React/Vue/Shopify on the public site.
- No image sliders that preload six 3840px files (today’s homepage does this).
- No autoplay video. Poster frame is enough.
- Client logos: one sprite or 6 tiny JPEGs, not 10× `@2x` 150px files in a JS slider.
- Serve WebP from the repo / Pages; generate 2 widths (`800w`, `1400w`) and `srcset`.
- Cache-Control long on hashed assets (Astro does this).

Mockups in this folder already follow the spirit: plain HTML/CSS, shared resized photos, system fonts.

---

## Cloudflare Free architecture

```
barnochata.com  ──DNS──►  Cloudflare (Free)
                              │
                              ├── Pages   static HTML (Git-connected)
                              ├── Email Routing   bookings@ → owner inbox
                              └── (optional later) R2 only if photo library
                                  outgrows the Git repo
```

| Piece | Use on Free? | Notes |
| --- | --- | --- |
| **Pages** | Yes — this is the site | Static Astro (or HTML) build. Custom domain on Free. |
| **DNS** | Yes | Apex + www. Already on Cloudflare today. |
| **Email Routing** | Yes | `bookings@example.com` without Google Workspace. Keep the address guests already know. |
| **R2** | **Not in v1** | A few dozen compressed photos fit in the Git repo. Revisit if they add a large video or hundreds of masters. |
| **Workers** | Not needed | Redirects file is enough. |
| **Pro / WAF / Image Resizing** | **No** | Resize at build time. Pro is not essential. |
| **Analytics** | Optional | Cloudflare Web Analytics (free) — no cookie banner required if we avoid marketing pixels in v1. |

**Cut the Shopify bill** only after Pages is live, redirects are tested, and Email Routing works. DNS can stay on Cloudflare the whole time; switch the apex from Shopify to Pages when ready.

**Limits that matter:** Pages file count and deploy size are ample for this site. Do not upload HEIC masters to Pages.

---

## How they will maintain it (plain language)

The owner should **never edit colours or layout** to change a price.

### Content model (recommended)

A folder of small text files the production site reads at build time:

```
content/
  site.md          ← WhatsApp, phones, email, address, Bangla footer
  rooms/
    akashmoni.md
    shornali.md
    …              ← price, one paragraph, bullets, photo file names
  eat.md           ← restaurant pitch + menu lists
  grounds.md       ← section headings + which photo
  visit.md         ← packages, deposit, FAQ
```

Each room file looks like this (example):

```md
---
title: AkashMoni Cottage
title_bn: আকাশমণি
price_bdt: 20000
extra_adult_bdt: 2500
kind: Family cottage
beds: 2 bedrooms
size_m2: 18
photos:
  - akash-ext.jpg
  - akash-bed.jpg
---

Newest cottage, in the quietest garden. Private balcony and a front veranda.
```

**To change a price:** open the room file, change `20000`, save.  
**To change a photo:** drop a new `.jpg` in `photos/` and change the filename in the list.  
**To change WhatsApp:** edit `site.md` once — every button updates.

### Workflow we recommend

1. The site lives in a Git repo connected to **Cloudflare Pages** (one click after first setup).
2. Owner edits the `content/` files on their computer (Cursor, VS Code, or even Notepad) **or** asks someone to edit them in the GitHub/Cursor web editor.
3. They commit / save. Pages rebuilds in a minute. The live site updates.
4. They preview first on a `*.pages.dev` URL if they want to check a price change.

No WordPress. No Sanity. No Shopify. If editing Git is too much later, a **single `content/` folder** is still simpler than a CMS — a trusted person can be walked through “open this file, change the number.”

Photos for production: keep **masters** in the archive (`01-shopify-export`); only compressed WebP/JPEG go in `public/photos/`.

---

## Build approach

| Layer | Choice | Why |
| --- | --- | --- |
| **These mockups** | Plain HTML + CSS, no install | Double-click / open in Chrome; phone device mode |
| **Production** | **Astro** (static) → Cloudflare Pages | HTML out, almost no JS, Markdown content collections match the folder above |
| **Styling** | One small CSS file (or scoped per page), no Tailwind CDN | Tailwind-in-browser is the opposite of the payload budget |
| **Images** | Build-time resize (Astro assets or a script) | Avoids Cloudflare Image Resizing (paid-adjacent) |
| **Forms** | None required | WhatsApp + mailto |
| **CMS** | None | `content/` files |

Eleventy is also fine if they prefer even less JavaScript tooling. **Do not** use Next.js, Nuxt, or Shopify Hydrogen.

---

## Phased delivery

### v1 — replace the shop with a resort site

- The 5 primary pages + 7 rooms + 2 legal + 404.
- WhatsApp / email booking, BDT, deposit copy, maps link.
- Redirects from all important Shopify URLs.
- Email Routing for `bookings@`.
- Compressed photo set (rooms + grounds + food + logo). **No HEIC, no stock filler.**
- English + the Bangla moments listed above.
- Chosen design language from the mockups (or a hybrid you mark up).

### v1.1 — polish after they use it

- Add/remove room photos they care about.
- Menu prices if the kitchen wants them public.
- A compressed video on Grounds (self-hosted or Cloudflare Stream later — Stream is not Free; a small MP4 on Pages is OK if &lt; ~8 MB).
- Slightly better map (still not a heavy embed).

### Later (not v1)

- Travel Tips / journal (only if they will actually write).
- Full Bangla for Home + Stay + Visit.
- Real availability (spreadsheet, or a simple “closed dates” list in `site.md` before any engine).
- Online deposit (bKash/SSLCommerz) if staff want less back-and-forth.
- Multi-language hreflang.

### What we will NOT do in v1

- Start the production Astro app before a design direction is chosen.
- Delete or overwrite `01-shopify-export` / `02-web-extract`.
- Recreate Shopify cart, search, or customer accounts.
- Paid CMS, Pro Cloudflare, R2 (unless photos explode).
- Full bilingual site, language switcher, or `/bn`.
- Booking engine, date picker with fake inventory.
- Newsletter, chatbots, Meta pixel, heavy animation, 3840px heroes.
- Invent facilities they did not write down.
- Use the stock “man with Post-its”, “planes at airport”, or generic Edison-bulb photos as if they were the resort (keep Edison **only** if you want a festival-night mood in a later gallery — not as Facilities proof).

---

## Design directions (for choosing a look)

Four mockups, same facts, four layout languages (not four skins). Open `mockups/index.html`. Review **desktop full window and** phone width 360–390px — they are different compositions.

| | Name | Desktop | Mobile |
| --- | --- | --- | --- |
| A | **Quiet atelier** | Split hero, glass nav, 12-col houses | Full-bleed + stacked plates |
| B | **Tropical modern** | Viewport hero, horizontal room runway | Vertical stills, fat WhatsApp |
| C | **River light** | Bilingual + bento grid | Snap tiles, BN + EN CTAs |
| D | **Night arrival** | Gold frame, 3-col film grid | Stacked dusk, gold fill CTA |

Approve **one** (or say “A layout with B colour”) before any production build.

---

## Open data fixes (small, do in v1 content)

1. Canonical WhatsApp: **01700000001** (fix the extra 0 on the old Contact page).
2. Mitali URL: stop using `room-1`.
3. Extra-adult fee: AkashMoni is 2,500; others 3,000 — keep that, do not “tidy” it.
4. ~~Day-package child age says “3–10”; overnight says “4–10”. Confirm with the owner; do not silently merge.~~ **Resolved.** Confirmed by the owner 9 Nov 2026: 3-10 for all.
5. Location wording: they are **Savar / Zirabo**, not Gazipur. Drop “Gazipur Zirabo” from home copy.
6. Refund policy URL on Shopify is empty; the real rules are the FAQ. Carry FAQ, not the blank policy.

---

## Approval checklist

- [ ] IA: five pages + rooms, no cart, no blog in nav
- [ ] Booking stays WhatsApp + email
- [ ] Bangla = moments, not a second site
- [ ] Cloudflare Free only (Pages + Email Routing)
- [ ] Content stays in Markdown files the owner can edit
- [ ] One design direction chosen from the mockups
- [ ] Then — and only then — production Astro on Pages
