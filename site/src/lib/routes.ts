import { rooms } from './content';
import type { Locale } from './i18n';

/**
 * English page -> Bangla page. Each pair gets reciprocal hreflang links and a language
 * switch in the footer. Keep this list in step with src/pages/bn/.
 */
export const pairs: [string, string][] = [
  ['/', '/bn/'],
  ['/stay/', '/bn/stay/'],
  ['/day/', '/bn/day/'],
  ['/corporate/', '/bn/corporate/'],
  ['/picnic/', '/bn/picnic/'],
  ['/family/', '/bn/family/'],
  ['/couples/', '/bn/couples/'],
  ['/pool/', '/bn/pool/'],
  ['/prices/', '/bn/prices/'],
  ['/weekend/', '/bn/weekend/'],
  ['/faq/', '/bn/faq/'],
  ['/location/', '/bn/location/'],
  ['/contact/', '/bn/contact/'],
];

/** Every indexable English page, in sitemap order. */
export const englishPages: string[] = [
  '/',
  '/stay/',
  ...rooms.map((room) => `/stay/${room.slug}/`),
  '/day/',
  '/corporate/',
  '/picnic/',
  '/family/',
  '/couples/',
  '/pool/',
  '/prices/',
  '/weekend/',
  '/reviews/',
  '/eat/',
  '/grounds/',
  '/gallery/',
  '/faq/',
  '/location/',
  '/policies/',
  '/contact/',
  '/privacy/',
  '/terms/',
];

export const bnPages: string[] = pairs.map(([, bn]) => bn);

export function alternates(path: string): { en: string; bn: string } | undefined {
  const pair = pairs.find(([en, bn]) => en === path || bn === path);
  return pair ? { en: pair[0], bn: pair[1] } : undefined;
}

/** A link target in the given language: the Bangla page when one exists, otherwise the English page. */
export function localHref(enPath: string, locale: Locale): string {
  if (locale === 'en') return enPath;
  return pairs.find(([en]) => en === enPath)?.[1] ?? enPath;
}

/** Footer links to the pages written for what people search. */
export const planLinks = {
  en: [
    { href: '/corporate/', label: 'Corporate days' },
    { href: '/picnic/', label: 'Picnics' },
    { href: '/family/', label: 'Families' },
    { href: '/couples/', label: 'Couples' },
    { href: '/pool/', label: 'Swimming pool' },
    { href: '/weekend/', label: 'Weekends' },
    { href: '/prices/', label: 'Prices' },
    { href: '/reviews/', label: 'Reviews' },
    { href: '/faq/', label: 'Questions' },
  ],
  bn: [
    { href: '/bn/corporate/', label: 'অফিস ডে-আউট' },
    { href: '/bn/picnic/', label: 'পিকনিক' },
    { href: '/bn/family/', label: 'পরিবার' },
    { href: '/bn/couples/', label: 'দম্পতি' },
    { href: '/bn/pool/', label: 'সুইমিং পুল' },
    { href: '/bn/weekend/', label: 'সাপ্তাহিক ছুটি' },
    { href: '/bn/prices/', label: 'দাম' },
    { href: '/bn/faq/', label: 'প্রশ্নোত্তর' },
  ],
};
