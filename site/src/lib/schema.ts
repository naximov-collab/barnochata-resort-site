import { site, bdt, photo, type Room } from './content';

const origin = 'https://barnochata.com';

const facebookShare = 'https://www.facebook.com/share/1JY1xE5Yif/';

function resortRef() {
  return { '@type': 'Resort', '@id': `${origin}/#resort`, name: site.name, url: `${origin}/` };
}

// The full block goes on the homepage, /location/ and /contact/. Facts only from the site:
// no rating, no review stars, no amenities the resort does not show.
export function resortSchema(full = true) {
  const data: Record<string, unknown> = {
    '@context': 'https://schema.org',
    '@type': 'Resort',
    '@id': `${origin}/#resort`,
    name: site.name,
    alternateName: [site.name_bn, ...site.alternate_names],
    url: `${origin}/`,
    image: `${origin}/og.jpg`,
    telephone: site.call_primary_e164,
    email: site.email,
    address: {
      '@type': 'PostalAddress',
      streetAddress: site.street,
      addressLocality: site.locality,
      addressRegion: site.region,
      addressCountry: site.country,
    },
    geo: { '@type': 'GeoCoordinates', latitude: site.lat, longitude: site.lng },
    hasMap: site.maps,
    priceRange: `${bdt(site.price_from)}–${bdt(site.price_to)} per night`,
    checkinTime: site.check_in,
    checkoutTime: site.check_out,
    numberOfRooms: 7,
    smokingAllowed: false,
    sameAs: [facebookShare, site.facebook],
  };
  if (full) {
    data.description =
      'A 10-acre family garden resort with seven cottages, a restaurant, a pool and a lake in Yarpur, Zirabo, Ashulia, Savar, about 40 minutes from central Dhaka.';
    data.contactPoint = [
      { '@type': 'ContactPoint', contactType: 'reservations', telephone: site.call_primary_e164, availableLanguage: ['Bengali', 'English'] },
      { '@type': 'ContactPoint', contactType: 'reservations', telephone: site.call_backup_e164, availableLanguage: ['Bengali', 'English'] },
      { '@type': 'ContactPoint', contactType: 'reservations', name: 'WhatsApp', telephone: `+${site.whatsapp_e164}`, url: `https://wa.me/${site.whatsapp_e164}`, availableLanguage: ['Bengali', 'English'] },
    ];
    data.currenciesAccepted = 'BDT';
    data.paymentAccepted = 'Cash, bKash, credit and debit cards';
    data.amenityFeature = [
      'Swimming pool',
      "Children's pool",
      'Restaurant',
      'Playground',
      'Lake',
      'Playing fields',
      'Organic garden',
      'Library',
      'Covered conference area',
      'Wi-Fi',
      'Air conditioning',
      'Airport transfer on request',
    ].map((name) => ({ '@type': 'LocationFeatureSpecification', name, value: true }));
  }
  return data;
}

// Room pages: an Offer for the HotelRoom. No Product type.
export function roomSchema(room: Room) {
  const url = `${origin}/stay/${room.slug}/`;
  return {
    '@context': 'https://schema.org',
    '@type': 'Offer',
    url,
    price: String(room.price_bdt),
    priceCurrency: 'BDT',
    description: 'Per night, with welcome drinks and four meals. VAT included, 5% service charge extra.',
    offeredBy: resortRef(),
    itemOffered: {
      '@type': 'HotelRoom',
      name: room.title,
      description: room.body,
      url,
      image: `${origin}${photoImage(room.photo)}`,
      floorSize: { '@type': 'QuantitativeValue', value: room.size_m2, unitCode: 'MTK' },
      containedInPlace: resortRef(),
    },
  };
}

// /day/: one Offer per visible day-long price.
export function dayOffers(rows: { name: string; price: number; unit?: string; note?: string }[]) {
  const url = `${origin}/day/`;
  return {
    '@context': 'https://schema.org',
    '@type': 'OfferCatalog',
    name: 'Day-long packages, 9am–6pm',
    url,
    itemListElement: rows.map((row) => ({
      '@type': 'Offer',
      name: row.name,
      ...(row.note ? { description: row.note } : {}),
      url,
      price: String(row.price),
      priceCurrency: 'BDT',
      ...(row.unit ? { priceSpecification: { '@type': 'UnitPriceSpecification', price: String(row.price), priceCurrency: 'BDT', unitText: row.unit } } : {}),
      offeredBy: resortRef(),
    })),
  };
}

function photoImage(id: string): string {
  return photo(id).hero.webp;
}

export function faqSchema(faqs: { q: string; a: string }[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faqs.map((item) => ({
      '@type': 'Question',
      name: item.q,
      acceptedAnswer: { '@type': 'Answer', text: item.a },
    })),
  };
}

export function crumbs(items: { name: string; path: string }[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: item.name,
      item: `${origin}${item.path}`,
    })),
  };
}
