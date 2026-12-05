import { site, day, rooms, googleRating } from './content';

export type Locale = 'en' | 'bn';

const bnDigits = '০১২৩৪৫৬৭৮৯';

/** Latin digits to Bangla digits. Phone, WhatsApp and bKash numbers are never passed through this. */
export function toBn(text: string): string {
  return text.replace(/[0-9]/g, (digit) => bnDigits[Number(digit)]);
}

export function num(amount: number, locale: Locale): string {
  const text = amount.toLocaleString('en-GB');
  return locale === 'bn' ? toBn(text) : text;
}

export function money(amount: number, locale: Locale): string {
  return `৳${num(amount, locale)}`;
}

const dayRoomPrices = (day.rooms as { price_bdt: number }[]).map((room) => room.price_bdt);

/**
 * Facts that page copy may use as {placeholders}. Prices and percentages come from
 * site.yml and day.yml, so a price change there updates every page in both languages.
 */
export function facts(locale: Locale): Record<string, string> {
  const bn = locale === 'bn';
  return {
    grounds: money(day.grounds_only.price_bdt, locale),
    grounds_bdt: `BDT ${num(day.grounds_only.price_bdt, 'en')}`,
    day_room_from: money(Math.min(...dayRoomPrices), locale),
    day_room_to: money(Math.max(...dayRoomPrices), locale),
    group: money(day.group[0].price_bdt, locale),
    stay_from: money(site.price_from, locale),
    stay_to: money(site.price_to, locale),
    stay_from_bdt: `BDT ${num(site.price_from, 'en')}`,
    deposit: `${num(site.deposit_percent, locale)}%`,
    day_extra_bed: money(day.extra_bedding_bdt, locale),
    extra_adult: money(Math.max(...rooms.map((room) => room.extra_adult_bdt)), locale),
    extra_adult_akash: money(rooms.find((room) => room.slug === 'akashmoni')!.extra_adult_bdt, locale),
    whatsapp: site.whatsapp_display,
    phone: site.call_primary_display,
    phone2: site.call_backup_display,
    bkash: site.bkash,
    hours: bn ? 'সকাল ৯টা থেকে সন্ধ্যা ৬টা' : site.day_hours,
    phone_hours: bn ? 'সকাল ৮টা থেকে রাত ১০টা' : site.phone_hours,
    check_in: bn ? 'দুপুর ১২টা' : site.check_in,
    check_out: bn ? 'সকাল ১১টা' : site.check_out,
    rating: googleRating(locale),
  };
}

export function fill(text: string, locale: Locale): string {
  const values = facts(locale);
  return text.replace(/\{(\w+)\}/g, (_, key: string) => {
    if (!(key in values)) throw new Error(`Unknown placeholder {${key}} in "${text.slice(0, 60)}"`);
    return values[key];
  });
}

function escapeHtml(text: string): string {
  return text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

/** Fills placeholders, escapes, and turns [text](/path/) into internal links. Only site-relative links. */
export function rich(text: string, locale: Locale): string {
  return escapeHtml(fill(text, locale)).replace(/\[([^\]]+)\]\((\/[^)\s]*)\)/g, '<a href="$2">$1</a>');
}

/** Shared interface words. Page copy lives in content/landing/*.yml. */
export const ui = {
  en: {
    skip: 'Skip to content',
    enquire: 'Enquire',
    menu: 'Menu',
    home: 'Home',
    call: 'Call',
    whatsappBar: 'WhatsApp',
    enquireWa: 'Enquire on WhatsApp',
    railSmall: 'Overnight from',
    rail: `BDT ${num(site.price_from, 'en')} · four meals`,
    orCall: `Or call, ${site.phone_hours}:`,
    phone: `Phone ${site.phone_hours}:`,
    privacy: 'Privacy',
    terms: 'Terms',
    switchLabel: 'বাংলা',
    switchLang: 'bn',
    more: 'Plan a day',
    pagesLabel: 'Pages',
    bookLabel: 'Book',
  },
  bn: {
    skip: 'মূল অংশে যান',
    enquire: 'জানতে চান',
    menu: 'মেনু',
    home: 'হোম',
    call: 'কল করুন',
    whatsappBar: 'হোয়াটসঅ্যাপ',
    enquireWa: 'হোয়াটসঅ্যাপে জানতে চান',
    railSmall: 'রাতে থাকা',
    rail: `${money(site.price_from, 'bn')} থেকে · চার বেলার খাবার`,
    orCall: 'অথবা কল করুন, সকাল ৮টা থেকে রাত ১০টা:',
    phone: 'ফোন, সকাল ৮টা থেকে রাত ১০টা:',
    privacy: 'প্রাইভেসি',
    terms: 'শর্তাবলি',
    switchLabel: 'English',
    switchLang: 'en',
    more: 'দিনের পরিকল্পনা',
    pagesLabel: 'পাতাসমূহ',
    bookLabel: 'বুকিং',
  },
} as const;
