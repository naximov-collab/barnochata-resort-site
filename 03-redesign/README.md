# 03 — Redesign (plan + mockups)

This folder is **not** the live rebuild. It is what to approve before anyone deploys to Cloudflare.

Shopify and web extracts stay in `01-shopify-export/` and `02-web-extract/`. Do not delete them.

## What is here

| Path | What to do with it |
| --- | --- |
| [`PLAN.md`](PLAN.md) | The site plan: pages, booking, Bangla, performance, Cloudflare Free, how the owner edits prices. **This is the durable source.** |
| [`COMPETITION.md`](COMPETITION.md) | Live-site notes: Bangladesh resorts + world-class luxury web. Steal vs avoid. |
| [`mockups/index.html`](mockups/index.html) | Gallery of four design languages. Start here. |
| `mockups/direction-a` … `d` | Full Home / Room / Visit HTML you can open locally. |
| `mockups/assets/` | Shared, compressed photographs from their library. |
| `mockups/ui.js` | Tiny shared script: mobile nav + optional reveal. No libraries. |

A visual of the plan (IA, booking, Free-tier map) is in the Cursor canvas  
`barnochata-rebuild-plan.canvas.tsx` — open it beside chat. If the canvas and `PLAN.md` ever disagree, **trust PLAN.md**.

## How to review the mockups

Do **both** views. Desktop and mobile are different compositions of the same brand — not one layout scaled.

1. In File Explorer go to `<local>\Barnochata\03-redesign\mockups\`.
2. Double-click `index.html`. It opens in Edge or Chrome. No install, no `npm`.
3. Click **Open home** on a direction.
4. **Desktop:** full window. Look for glass nav, reserve dock, shadows, hover, ken-burns, large type.
5. **Mobile:** press `Ctrl+Shift+M` and set the width to **360–390px**. It should feel sleek and editorial, with a huge WhatsApp tap — not a shrunken desktop.
6. Tap through **AkashMoni** and **Visit**. WhatsApp goes to the real number (`+880 1700 000001`).

You can also right-click a file → Open with → Chrome, or drag the HTML onto a browser window.

**On a phone:** copy the whole `mockups` folder (self-contained: CSS + `ui.js` + `assets/`). Opening `index.html` from Files/Drive works. Images are local — nothing loads from Shopify.

## Performance budget (why it stays HTML/CSS)

- System fonts only. No webfont files, no Google Fonts.
- One eager hero per page; other photos `loading="lazy"`.
- Motion is CSS `transform` + `opacity`. Ken-burns and hover lift: desktop + fine pointer only.
- `prefers-reduced-motion` turns motion off. Coarse pointer: no hover-dependent UX.
- No React, npm, GSAP, Lenis, autoplay video.
- Shared JS (`ui.js`) is only hamburger + IntersectionObserver reveals.

## What you are choosing

Same facts in four **languages** (not four skins):

| | Name | Desktop personality | Mobile personality |
| --- | --- | --- | --- |
| A | **Quiet atelier** | Split hero, glass nav, 12-col houses, ken-burns | Full-bleed + stacked plates, 52px WhatsApp |
| B | **Tropical modern** | Viewport hero, horizontal runway of rooms | Vertical stills, fat WhatsApp bar |
| C | **River light** | Bilingual + asymmetric bento | Snap tiles, BN + EN CTAs |
| D | **Night arrival** | Gold frame, film grid, dusk cinema | Stacked dusk cards, gold fill CTA |

Write down one letter, or a hybrid (“C’s Bangla, A’s type”). Production Astro does not start until that note exists.

## How the plan relates

The mockups prove *feel*. `PLAN.md` is *what we will build*: five primary pages, WhatsApp (no cart), English + key Bangla, Markdown content the owner can edit, Cloudflare Pages + Email Routing on the Free tier.

IA is unchanged after competitive research — no extra primary page is required to feel “top in country.” The mockups only show Home, one room, and Visit. Eat and Grounds follow the chosen language.

**Visual bar (Aug 2026):** mockups were remade after the first set read as dated. Desktop may be as advanced as CSS allows; mobile stays a separate, faster expression. See `COMPETITION.md`.

## After you approve

1. Mark a direction (or hybrid) in chat or at the bottom of `PLAN.md`.
2. Then — and only then — a production static site on Cloudflare Pages.
3. Keep this folder as the art-direction reference.
