# Changing the Barnochata site

You do not edit colours, fonts, or layout to change a price. Prices, phone numbers, and the words on the pages live in `site/content`. Someone then rebuilds the site and the new pages replace the old ones.

UK spelling is used on purpose (`favourites`, `enquiry`).

## Change a price

Overnight prices are one file per cottage:

- `content/rooms/akashmoni.yml` — `price_bdt: 20000` and `extra_adult_bdt: 2500`
- `content/rooms/shornali.yml`
- `content/rooms/shymoli-dipali.yml`
- `content/rooms/banalota.yml`
- `content/rooms/nilanjona.yml`
- `content/rooms/sreenagor.yml`
- `content/rooms/mitali.yml`

AkashMoni's extra adult is 2,500. The others are 3,000. Do not make them all the same unless the resort has decided that.

Day prices are in `content/day.yml`. The 999 taka grounds-and-pool price, the day-room prices, and the group price are separate. Change the number next to `price_bdt`.

After saving, from the `site` folder:

```bash
npm run build
npm run preview
```

Look at the cottage page and the day page. If they are right, commit the file (or ask someone to) so the live site rebuilds.

## Change a phone number, WhatsApp, or bKash

Open `content/site.yml`.

- WhatsApp display `01700-000001` and `whatsapp_e164: "8801700000001"` (no plus, no leading zero).
- Call buttons use `call_primary_e164: "+8801700000002"`. The backup is `+8801700000003`.
- bKash merchant is `bkash: "01700000004"`.
- Email is `email: bookings@example.com`.

Every button reads this file. You only edit it once.

## Change a paragraph

The room description is the `body:` line in that room's file. Longer pages:

- `content/eat.yml` — restaurant words and the dish names. Dish names are the live menu. Do not add prices unless the kitchen wants them public.
- `content/grounds.yml` — pool, lake, fields, playground.
- `content/policies.yml` — deposit, cancellation, children, couples, and the questions at the bottom.
- `content/day.yml` — what a day visit includes.
- `content/legal.yml` — the short privacy and terms pages.

Keep the facts that are already decided:

- Children under 3 stay free. Ages 3–10 get 20% off. That age range is for stays and for day visits. Do not put meal times on the site.
- Couples may be asked to show a marriage certificate or valid ID at check-in. The exact document wording is still open.
- There is no in-room spa, no guided tour, and no business centre. Do not add them.
- Airport transfer is "on request", for guests who are staying.
- Ashulia is correct. Do not write Gazipur.
- Banalota Sheen, Shondha Matoti, and Sreenagor Kothir stay in English only until someone checks the signs.

## Photos

The large photograph at the top of a page comes from `03-redesign/masters`. Change the `photo:` name in the room or grounds file only if a developer has added that name to `scripts/images.mjs`. Run `npm run images` and then `npm run build`. Do not run a photo through a second compression app first.

Phone-sized files stay as they are: hero `-t`, `-c`, `-s` and `-m`, the 400px room photos, and gallery 400/800. Do not replace or enlarge them. Sharper copies for big screens are separate files. `scripts/desktop.mjs` builds them from `masters/desktop` and writes `src/generated/desktop.json`. The site only requests those wider files when the screen is at least 1200px wide. It does not preload them. A master must not be stretched past its own width (pool 3200, Shymoli 3021, Banalota, Nilanjona and the library 2048, the lily pond and paddy 2048, the boutique 1536).

The sharper room and gallery files already installed are desktop-only: `public/i/r/<id>-l` and `-xl`, and `public/i/gallery/extra-NN-xl`. Phones still use the 400px room file and the gallery 400/800 files. `masters/desktop/supplied.json` lists those sizes. `scripts/desktop.mjs` registers them; it does not encode them again.

To add another sharper room or gallery photo later, put the original in `masters/desktop` and add a job in `scripts/desktop.mjs`. Use group `room` and the id from `content/galleries` (for example `b02`), or group `gallery` and the id from `content/gallery-live.yml` (for example `extra-01`). Set `mobileMax` to 400 for a room photo and 800 for a gallery extra. Widths above that are desktop-only. The cottage page and the gallery page already look for those ids.

The row of photographs on a cottage page is `content/galleries/<cottage>.yml`. The order in that file is the order on the page. The first six show at once. The rest sit behind “More photos”. Captions are the `alt` line. The picture files are generated (`public/i/r/`). Replacing a soft photograph needs a larger original and a developer to run `scripts/galleries.mjs` for a new small file, or `scripts/desktop.mjs` for a desktop-only file. Do not enlarge a small file to make it look bigger. AkashMoni’s current photographs are only about 400–730 pixels wide, so they are shown small on purpose.

## Bangla lines to be checked by a native speaker

These are on the site. The marker is not shown to guests. Please correct the file if a line is wrong.

1. `content/site.yml` `day_bn`: ঢাকা থেকে মাত্র এক ঘণ্টার পথ। পরিবার, বন্ধু কিংবা অফিসের সবাইকে নিয়ে কাটিয়ে যান সবুজে ঘেরা একটা দিন।
2. `content/site.yml` `stay_bn`: প্রতিটি রাতের প্যাকেজে থাকছে ওয়েলকাম ড্রিংক আর চার বেলার খাবার: সকালের নাস্তা, দুপুরের খাবার, বিকেলের নাস্তা আর রাতে বারবিকিউ।
3. `content/site.yml` `couples_bn`: চেক-ইনের সময় দম্পতিদের বিবাহের সনদ অথবা বৈধ পরিচয়পত্র দেখাতে বলা হতে পারে।
4. `content/eat.yml` `intro_bn`: খাঁটি বাংলা রান্না, ভর্তা-ভাত থেকে বিরিয়ানি, সাথে চাইনিজ, থাই আর সন্ধ্যায় বারবিকিউ।
5. `content/grounds.yml` `intro_bn`: দশ একর জুড়ে সবুজ মাঠ, এক একরের লেক, শতবর্ষী বটগাছ আর নিজেদের সবজি বাগান।
6. `content/policies.yml` `steps_bn`: বুকিং নিশ্চিত করতে ৫০% অগ্রিম দিতে হয়: বিকাশে (মার্চেন্ট ০১৩২৫০৮৩৯৮৪) অথবা সরাসরি রিসোর্টে এসে। বাকি টাকা রিসোর্টে কার্ডেও দেওয়া যায়।
7. `content/policies.yml` `cancel_bn`: ৭ দিন বা তার আগে বাতিল করলে পুরো অগ্রিম ফেরত, ৭২ ঘণ্টা আগে পর্যন্ত বাতিল করলে ৮০% ফেরত, আর ৭২ ঘণ্টার কম সময় থাকলে অগ্রিম ফেরত দেওয়া হয় না।
8. `content/site.yml` `address_bn`: ইয়ারপুর, জিরাবো, আশুলিয়া, সাভার, ঢাকা। The spelling of Yarpur (ইয়ারপুর) still needs a native check.
9. Stay page heading, `কোন কটেজ খালি আছে জেনে নিন` (Check availability).
10. Grounds, `শাপলা ও ফোয়ারা` (Lilies and the fountains). This is the lily pond and the fountain area, not the lake. The fountain is not in the photograph.

Shornali's Bangla name স্বর্ণালী is confirmed and is the only cottage name shown in Bangla. These spellings are in the room files as `title_bn_pending` and are not on the website yet: আকাশমণি, শ্যামলী ও দীপালি, নীলাঞ্জনা ও নয়নতারা, মিতালী. Move one into `title_bn` only after the sign has been checked.

## Still open, so the wording stays cautious

- Cancellation: the site says 80% of the deposit comes back when you cancel less than 7 days but at least 72 hours before the visit. Please confirm that window.
- Pool: the site does not mention a lifeguard or opening hours. It only says the main pool slopes to 1.2 m and there is a shallow pool for little ones.
- The couple-ID sentence can be made more precise when you decide the exact document.

## What not to edit

Do not edit `src/` to change a price. Do not paste guest names, bookings, or Shopify customer exports into this repository.
