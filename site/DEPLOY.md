# Deploying barnochata.com

Live on Cloudflare Workers since 9 November 2026, 20:57 GMT. The shop is no longer Shopify. This note is how the two Workers are set up, how to publish a new build, and how to roll back. Do not put tokens, account ids, or zone ids in this file.

## What is live

| Host | Worker | Where the code is |
| --- | --- | --- |
| `barnochata.com` | `barnochata` | `site/` — static assets from `site/dist`, plus `site/worker/index.js` for `POST /e` (tap counts) |
| `www.barnochata.com` | `barnochata-www-redirect` | `www-redirect/` — 301 to `https://barnochata.com`, path and query kept |

Both hostnames are custom domains. Cloudflare created a proxied `AAAA` `100::` record for each when the domain was attached. `www` does not serve the site itself, and it has no `workers.dev` hostname (`workers_dev` is false).

`site/public/_redirects` only lists old Shopify paths. It must not contain `https://www.barnochata.com/*`. Workers static assets reject an absolute URL in that file (error 100324). The www hostname is the other Worker.

Mail was not moved. The five Google Workspace MX records, the TXT records (SPF, DKIM, verifications), the Shopify mail CNAMEs, and the `mail` CNAME were left as they were. Do not edit those to change the website.

## Build and preview

```bash
cd site
npm ci
npm run build
npm run preview
```

Open `http://127.0.0.1:4173`. That applies `_headers` and `_redirects`. It does not contact Cloudflare.

`npm run images` is only for a new master photograph in `03-redesign/masters`. A price or sentence change does not need it.

`npx wrangler dev` from `site/` is the local Workers runtime. It does not deploy.

The www Worker, on your own machine:

```bash
cd www-redirect
npm test
```

## Publish a new build

Both commands below publish to the live hostnames. Run them only when the preview is the site you want guests to see.

Commit and push to `main` first, then deploy from that commit. Two builds went live on 10 November (versions `2f3d6968` and `3e80aa44`) with changes that were never committed, so GitHub no longer matched the site. They were found and added back to the source on 15 November. After a deploy, `npx wrangler deployments list` shows the version, and that should match the commit you built.

Building on Windows works. `.gitattributes` keeps files at LF, so a Windows build produces the same bytes, CSP hashes and `site.<hash>.js` name as a Linux one.

Site:

```bash
cd site
npm ci
npm run build
npx wrangler deploy
```

www redirect, only if `www-redirect/` changed:

```bash
cd www-redirect
npx wrangler deploy
```

`wrangler deploy` from `www-redirect/` keeps the custom domain `www.barnochata.com`. It does not create a `workers.dev` URL.

## Rollback

A bad build, domain still correct: from `site/`, `npx wrangler rollback`. That restores the previous Worker version. It does not change DNS or mail.

Back to Shopify, about two minutes, only while the Shopify shop still exists:

1. Cloudflare dashboard → Workers & Pages → `barnochata` → Settings → Domains & Routes → remove `barnochata.com`.
2. Same for `barnochata-www-redirect` and `www.barnochata.com`. Removing a custom domain deletes the Worker-managed `AAAA` `100::` record.
3. DNS → Records → add back:
   - `A` `barnochata.com` `23.227.38.65`, DNS only (grey cloud), TTL Auto.
   - `CNAME` `www` `shops.myshopify.com`, DNS only, TTL Auto.
4. Shopify admin → Settings → Domains: `barnochata.com` must still be connected. Leave the `*.myshopify.com` address in place.
5. Check: `curl -sI https://barnochata.com | grep -i powered-by` shows Shopify.

Do not change MX, TXT, DKIM, or the mail CNAMEs as part of this. After the Shopify shop is cancelled, step 4 cannot work and there is no way back to the old theme.

## Cancelling Shopify

Only after the new site has been what guests see for a few days, redirects work, and `bookings@example.com` still arrives.

1. Download any last payout or tax report. `01-shopify-export` is the August 2026 archive and does not include later orders.
2. Confirm the domain is no longer required by the shop.
3. Pause the shop, then cancel the subscription. Remove the card on file.
4. The `myshopify.com` address stops when the shop closes.

## Zone settings to confirm

These are dashboard settings on the `barnochata.com` zone. This repository does not change them.

- SSL/TLS → Always Use HTTPS: on.
- Minimum TLS version: 1.2.
- HSTS in the dashboard only after HTTPS is confirmed. The site already sends `max-age=31536000; includeSubDomains`. Preload is a separate decision and is not in `_headers`.
- Bot Fight Mode / JavaScript detections: off. Its script is injected inline, changes on every request and is blocked by the site's CSP, so it only adds bytes and a console error.
- DNSSEC: on, with the DS record left at the registrar.
- Brotli: on. HTTP/3: on. 0-RTT Connection Resumption: on. Early Hints: off (with Workers static assets its background requests fail as 504s, and the page preloads its main photo itself).
- Rocket Loader: off. Email Address Obfuscation: off. Auto Minify: off.

## Tap counts

There is no Google Analytics. `public/site.js` sends one beacon to `POST /e` when a visitor taps WhatsApp, Call, email, directions, the deposit note or the reviews link. `worker/index.js` checks it (known button names, the site's own origin, at most 512 bytes) and writes one row to Workers Analytics Engine: button, place on the page, page, country, device. No cookies and no IP address. `run_worker_first: ["/e"]` means every other request is a static asset and never runs the script.

- Datasets: `barnochata_taps` (live) and `barnochata_taps_preview`. Analytics Engine keeps 90 days.
- Read them with `node scripts/taps.mjs` (last 28 days), `node scripts/taps.mjs 90`, or `node scripts/taps.mjs 7 preview`.
- Analytics Engine must be enabled once for the account (Workers → Analytics Engine) before a deploy with the `TAPS` binding succeeds.

Visits and real-phone speed come from Cloudflare Web Analytics, which loads after the page has finished loading.

## After a release

- [securityheaders.com](https://securityheaders.com/?q=https://barnochata.com) — aim for A.
- [Mozilla Observatory](https://observatory.mozilla.org/analyze/barnochata.com) — aim for A or A+.
- On a phone in Bangladesh, open `/cdn-cgi/trace`. `colo=DAC` is the Dhaka site. `SIN` or `BOM` means that network is sent to Singapore or Mumbai.
