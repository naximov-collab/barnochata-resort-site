# Test report

Playwright 1.58-class browsers (Chromium, Firefox, WebKit), run against `http://127.0.0.1:4173` after `npm run build`. The suite is `site/tests/` and `npm test` from `site/`. Final run after the cottage galleries, the straight headings, and the favicon: see the counts below. The earlier run on the one-photo site was 23 passed, 0 failed.

Noto Sans Bengali is installed on this machine (`fonts-noto-core`), with Lohit Bengali as well (`fonts-beng`). `document.fonts.check('16px "Noto Sans Bengali"')` passed on the phone matrix.

## Matrix

| Device | Viewport | DPR | CPU | Browser | What was checked |
| --- | --- | ---: | ---: | --- | --- |
| Samsung Galaxy A14 class | 360×800 | 2 | 4× | Chromium | Home: no sideways scroll, CLS under 0.01, Bangla visible, booking bar |
| Xiaomi Redmi 12C class | 360×640 | 2 | 6× | Chromium | Same |
| Tecno Spark class | 393×873 | 2.5 | 4× | Chromium | Same |
| Symphony / Walton class | 412×915 | 2.5 | 4× | Chromium | Same |
| Very small / 1 GB class | 320×568 | 2 | 6× | Chromium | Same, plus a screenshot |
| Galaxy landscape | 800×360 | 2 | 4× | Chromium | Same |
| Redmi landscape | 873×393 | 2.5 | 4× | Chromium | Same |
| Tablet | 768×1024 | 2 | 4× | Chromium | Same |
| Common laptop | 1366×768 | 1 | 2× | Chromium | Desktop rail instead of the bottom bar |
| Desktop | 1440×900 | 1 | 1× | Chromium | Same, plus a screenshot |
| iPhone 13 | 390×844 | WebKit default | — | WebKit | Home, AkashMoni, Contact |
| iPhone SE | 375×667 | WebKit default | — | WebKit | Home, AkashMoni, Contact |
| Laptop | 1366×768 | 1 | — | Firefox | Home, AkashMoni, Contact |
| Facebook in-app | 360×560, FB_IAB UA | 2 | — | Chromium | Bottom bar still visible |
| Opera Mini-style, JavaScript off | 360×800 | — | — | Chromium | Every page: heading, hero photo, WhatsApp link |
| Save-Data | 360×800, `navigator.connection.saveData` | — | — | Chromium | Hero stays, lazy images are not requested |
| Images blocked | 390×844 | — | — | Chromium | Alt text present, hero box taller than 200 px |
| 150% zoom | 360×800, CSS zoom | — | — | Chromium | Heading and bar still on screen, no image wider than the viewport |
| Dark mode and reduced motion | 390×844 | — | — | Chromium | Bar visible, page background is no longer the paper colour |

Also, on Chromium at 1366×768: crawl of every internal link and image, all 122 redirects, security headers, axe on every page, tap targets, analytics timing, and Bangla `lang` attributes.

Screenshots of each page type at 390 px and 1440 px are in `/opt/cursor/artifacts/screenshots/`, with the Facebook, dark-mode, and 320 px frames.

## Counts

| | Passed | Failed |
| --- | ---: | ---: |
| Chromium specs, including gallery, headings, favicon, and axe | 25 | 0 |
| WebKit iPhone 13 smoke | 1 | 0 |
| WebKit iPhone SE smoke | 1 | 0 |
| Firefox smoke | 1 | 0 |
| **Total** | **28** | **0** |

axe-core reported no serious or critical issues on any page. Lighthouse accessibility was 100 and SEO was 100 on the earlier full page set, and again on the home page and all seven cottages after the galleries were added.

## Bugs found and fixed

- `/policies/*` redirected `/policies/` to itself. The preview server now ignores an empty splat and a rule whose target is the same URL. The catch-all for unknown policy URLs is `/policies/:extra`, which does not match the policies page.
- Grey “after” text sat on the green booking panel and failed contrast. Those lines are white now.
- The header is inside the hero, so white type sits on the hero’s dark green when a contrast checker cannot see the photograph.
- A `style=""` attribute on the hero was blocked by the style hash. The rule is in the stylesheet.
- Cottage photos used to wait for JavaScript. They now have a real `src`, so the page is usable with JavaScript off. If the browser says Save-Data, `site.js` drops the lazy images and leaves the hero.
- `content-visibility` was reserving 900 px and shifted the short 404 page (CLS 0.16 under Lighthouse). Sections no longer do that. A fresh three-run check of the 404 page was CLS 0.
- Quick-action type was 11 px. It is 12 px, which is what the SEO font-size check wants. Call, WhatsApp, Menu, and Enquire targets are at least 48 px on a 360 px width.
- Astro 7 looks up the content files from the project directory (`process.cwd()`), not from the bundled prerender path.
- `npm audit --omit=dev` was failing on Astro 5 and an older sharp. The project is on Astro 7.4.8 and sharp 0.35.5. Production audit is clean.

## Cottage galleries

Each cottage page shows the live product photographs, in the same order as `products.json`. The first six are a sideways strip. The rest are inside “More photos”, which is a `<details>` element, so it works with JavaScript off and in the Facebook in-app browser. Opening a thumbnail uses a `<dialog>` when the browser has one. With JavaScript off the same link opens the photograph itself.

A Chromium check on Shymoli (25 photographs) requested only the first six thumbnails before anything was opened. The full-size file loaded when the first thumbnail was activated. Closed “More photos” did not fetch its images. Playwright covers open, close, keyboard, 320 px, the Facebook user-agent, and JavaScript off.

The cleaned photo pack was not in the workspace (`uploads/barnochata-photos-1.zip`, `barnochata-photos-2.zip`, `barnochata-photos-3.zip` were absent). These files are the Shopify CDN originals already downloaded, not enlarged. `scripts/galleries.mjs` reads `GALLERY_PACK` when a pack is unpacked into one folder.

Thumbnails are at most 160 px wide so a 400 px file stays sharp on a phone. The opened photograph is shown at its own pixel width, not stretched to the screen.

### Photographs under 900 px on the long edge

These are the ones worth replacing. The size is the CDN original. The site never scales a file up.

AkashMoni, all 18 (the owner’s note said 17 of 18 were 550–733 px; the files we received are all in that band or smaller):

| File | Source |
| --- | --- |
| a01, a02, a06, a08, a10, a14, a16, a18 | 733×550 |
| a03–a05, a07, a09, a12, a13, a15 | 413×550 |
| a11 | 426×550 |
| a17 | 412×550 |

Other cottages:

| File | Source |
| --- | --- |
| Banalota b08 | 651×754 |
| Banalota b09, b10, b12, b13 | 734×978 |
| Nilanjona n01 | 512×384 |
| Nilanjona n05 | 707×993 |
| Nilanjona n07 | 756×955 |
| Nilanjona n09–n12 | 734×978 |
| Shymoli s04 | 938×734 |
| Shymoli s07 | 935×733 |
| Shymoli s16 | 724×965 |
| Shymoli s18 | 705×918 |
| Shymoli s19 | 736×886 |
| Shymoli s20 | 715×1008 |
| Mitali m01 | 907×680 |
| Mitali m07 | 686×969 |
| Mitali m08 | 722×950 |
| Mitali m09 | 745×969 |
| Mitali m12 | 962×721 |
| Shornali h01 | 979×734 |
| Sreenagor k01 | 964×723 |

Everything else is about 1008 px or larger on the long edge (Shymoli’s first frame is 1200×900). Sreenagor has no frame under 900 px except k01.

## Headings

Display headings are one left-aligned block. The second line is not indented. Line-height is 1.08 and the margin under a display heading is 0.7 em. Playwright checks every page at 320, 390, and 1440: no heading is right-aligned, and a heading box does not cover the next element. Screenshots: `after-home-hero-390.png`, `after-home-howto-390.png`, `after-contact-message-390.png`, `after-policies-howto-1440.png`, and the 1440 pair of the home and the contact panel.

## Favicon

Taken from `03-redesign/masters/brncht-logo.jpg` (the same artwork as the live tab icon). Files: `favicon.ico` (16, 32, 48), `apple-touch-icon.png` (180, solid red, no transparency), `icon-192.png`, `icon-512.png`, and `site.webmanifest` (`Barnochata Resort` / `Barnochata`, theme `#2f5a3e`, `display: browser`). The same `favicon.ico` is also copied to `/favicon.ico` (not a redirect). There is no SVG. The artwork is a photograph of the logo, not a vector. Screenshot: `favicon-tab-and-homescreen.png`.

## Parity follow-up

- Cottage pages use the live sentence: “Welcome drinks and 4 meals are included (breakfast, lunch, evening snacks, BBQ dinner).”
- The live home carousel frame `IMG_5560` is on the home page, lazy, at `/i/h.webp`.
- All ten live partner marks are on the home page, lazy, with width and height set. Screenshot: `home-logos-390.png`.
- `/favicon.ico` returns 200.

## Conflicts with the live product text

Recorded in full in CONTENT-PARITY.md.

- Children 4–10 on the live product pages. The site says 3–10, which is the confirmed age.
- Dropped “finest VIP”, “best areas”, “finest suites”, and “Premium” on Sreenagor.
- The live Banalota sentence names Shondha Matoti twice. The new page names both cottages.
- “Conditions apply” on the service charge had no further rule. The page says 5% extra.

## Still open

- Cancellation: 80% between seven days and 72 hours is still the cautious reading of the old FAQ. the owner has not confirmed the window.
- The pool page does not mention a lifeguard or hours.
- Bangla lines in OWNER-GUIDE.md still need a native speaker. Only Shornali’s Bangla name is confirmed.
- WebPageTest and DebugBear were not run. The public WebPageTest endpoint returned a bot wall, and no account was created.
- This machine reaches Cloudflare in Ashburn, not Dhaka. The performance report says how the throttle was added.
- The photo-pack zips were not on disk, so AkashMoni is still the small CDN set. Replace those 18 files when a larger original exists.
- Lighthouse’s transfer size includes `gtag.js`, because the test lasts longer than four seconds. A guest who leaves immediately does not download it.
