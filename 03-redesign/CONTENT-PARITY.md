# Room content parity

Checked against `https://barnochata.com/products.json?limit=250` on 9 November 2026. `room-1` is Mitali Rooms. None of the products have variants other than the one nightly price, and none have tags. Image alt text on the live product JSON is empty, so the new gallery uses the cottage name.

The cleaned photo pack (`uploads/barnochata-photos-1.zip`, `-2.zip`, `-3.zip`) was not in the workspace when the galleries were built. The photographs are the Shopify CDN files, in the product-JSON order, saved as short files under `site/public/i/r/`. Nothing was enlarged past the source. `scripts/galleries.mjs` will read a local pack from `GALLERY_PACK` when those zips are available.

The old product pages say children aged 4–10 get 20% off. the owner confirmed the age is 3–10 for every stay and every day visit. The new pages use 3–10.

Every cottage page now uses the live meal line: “Welcome drinks and 4 meals are included (breakfast, lunch, evening snacks, BBQ dinner).” No meal times are given. The home page also includes the live carousel frame `IMG_5560` (the two-storey house) and all ten partner marks from the live homepage: PRAN-RFL, Unilever, Prime Bank, Meghna Group, Daffodil University, Navana Group, Dutch-Bangla Bank, Bashundhara Group, Walton, and Bank Asia. `/favicon.ico` is a copy of the logo icon.

Phrases that were dropped because they are not facts: “our finest VIP accommodation”, “one of the best areas”, “one of our finest suites”, and the “Premium Cottage Suites” label on Sreenagor (it is the lowest price). The live Banalota sentence names Shondha Matoti twice; the new page names Banalota Sheen and Shondha Matoti. “Conditions apply” on the service charge had no further rule, so the page says the 5% charge is extra.

There is no in-room spa, guided tour, or business centre in these product texts. Airport transfer is not a room fact; it stays on the grounds page as “on request”.

## AkashMoni — 18 photos — `/stay/akashmoni/`

| Live fact | Where it is now |
| --- | --- |
| BDT 20,000 | Price under the title, and in the “More about” note |
| 2 bedrooms, 1 en-suite and 1 shared bathroom | Room details, and the more note |
| Private balcony and front veranda | Room details, intro, more note |
| Garden view | Room details |
| 18 m² | Room details. Matches the confirmed size |
| AC, Wi-Fi, TV, tea/coffee, locker, mini fridge | Amenities |
| Up to 2 extra adults at BDT 2,500 | Room details |
| Newest cottage, quiet green corner, bird-watching | Intro and more note |
| Welcome drinks and 4 meals (breakfast, lunch, evening snacks, BBQ dinner) | The line under the price, and the more note. Same sentence on the other six cottages |
| Bathrobe, slippers, toiletries, shower, hair dryer, towels, toilet | Amenities |
| Check-in 12:00, check-out 11:00, no smoking | The note under the details, and the more note |
| VAT in, 5% service extra | The note, and the more note |
| Children under 3 free; 3–10 at 20% off | The note. Live page said 4–10 |

## Banalota Sheen and Shondha Matoti — 13 photos — `/stay/banalota/`

| Live fact | Where it is now |
| --- | --- |
| BDT 12,500 | Price and more note |
| Veranda, garden view, 16 m² | Room details |
| Large double bedroom, en-suite | Room details |
| Carved wood, TV, Wi-Fi | Amenities and more note |
| Extra adults BDT 3,000, up to 2 | Room details |
| Quiet green corner | Intro and more note |
| Meals, bathroom kit, check-in, smoking, VAT, service, children | Same places as AkashMoni |

## Nilanjona and Noyontara — 14 photos — `/stay/nilanjona/`

| Live fact | Where it is now |
| --- | --- |
| BDT 12,500, modern suites | Price, intro, more note. “Modern” is the confirmed wording |
| Balcony and veranda, garden view, 14.5 m² | Room details |
| Large double bedroom, en-suite shower | Room details |
| Bird-watching | More note |
| Extra adults BDT 3,000 | Room details |
| Meals, bathroom kit, check-in, smoking, VAT, service, children | Same places as AkashMoni |

## Shymoli and Dipali — 25 photos — `/stay/shymoli-dipali/`

| Live fact | Where it is now |
| --- | --- |
| BDT 12,000 | Price and more note |
| Private balcony, pool view, 24 m² | Room details |
| Barbecue close to the rooms | Room details and more note |
| TV, Wi-Fi | Amenities |
| Extra adults BDT 3,000 | Room details |
| “Best area” and “finest suites” | Dropped. Not a fact |
| Meals, bathroom kit, check-in, smoking, VAT, service, children | Same places as AkashMoni |

## Sreenagor Kothir — 10 photos — `/stay/sreenagor/`

| Live fact | Where it is now |
| --- | --- |
| BDT 10,500 | Price and more note |
| Shared balcony, garden view, 12 m² | Room details |
| Own shower room, carved wood, near the fountain | Room details and more note |
| Japanese-inspired cottage | Intro and more note |
| Extra adults BDT 3,000 | Room details |
| “Premium” label | Dropped. It is the lowest price |
| Meals, bathroom kit, check-in, smoking, VAT, service, children | Same places as AkashMoni |

## Shornali — 12 photos — `/stay/shornali/`

| Live fact | Where it is now |
| --- | --- |
| BDT 20,000 for the whole cottage | Price and more note |
| 2 private balconies, 2 double bedrooms, living and dining, kitchen, large veranda | Room details and amenities |
| Garden, 66 m² | Room details |
| Sleeps 4 adults and 2 children; 2 extra adults at BDT 3,000 | Room details |
| Own private garden | Intro and more note |
| “Finest VIP” | Dropped |
| Meals, bathroom kit, check-in, smoking, VAT, service, children | Same places as AkashMoni |

## Mitali Rooms — 12 photos — `/stay/mitali/`

The live handle is `room-1`. The new URL is `/stay/mitali/`, and `/products/room-1` redirects there.

| Live fact | Where it is now |
| --- | --- |
| BDT 10,500 | Price and more note |
| Double or two single beds | Room details and amenities |
| Private balcony, garden view, 17 m² | Room details |
| Above the restaurant, in the middle of the resort | Intro and more note |
| Extra adults BDT 3,000 | Room details |
| Meals, bathroom kit, check-in, smoking, VAT, service, children | Same places as AkashMoni |

## Gallery photos that were only on the old homepage

These are not cottage interiors. They are on `/gallery/` as well as the older grounds pictures: the February grounds frame, the lawn, the hedge path, the lake, two pool and jacuzzi frames, the dining hall, and three garden frames (`IMG_5671`, `IMG_0025`, `IMG_0006`).
