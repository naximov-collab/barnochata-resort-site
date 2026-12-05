import fs from 'node:fs';
import path from 'node:path';
import { parse } from 'yaml';
import { desktop, type DesktopVariant } from './desktop';

const root = process.cwd();

export function readYaml(rel: string): any {
  const file = path.join(root, rel);
  const data = parse(fs.readFileSync(file, 'utf8'));
  if (!data || typeof data !== 'object') throw new Error(`Could not read ${rel}`);
  return data;
}

export interface Room {
  slug: string;
  order: number;
  title: string;
  list_title?: string;
  title_bn: string;
  title_bn_pending?: string;
  kind: string;
  line: string;
  price_bdt: number;
  extra_adult_bdt: number;
  size_m2: number;
  photo: string;
  alt: string;
  seo_title: string;
  seo_description: string;
  facts: string[];
  body: string;
}

export interface Site {
  name: string;
  name_bn: string;
  alternate_names: string[];
  whatsapp_display: string;
  whatsapp_e164: string;
  call_primary_display: string;
  call_primary_e164: string;
  call_backup_display: string;
  call_backup_e164: string;
  phone_hours: string;
  email: string;
  bkash: string;
  deposit_percent: number;
  facebook: string;
  address: string;
  address_bn: string;
  street: string;
  locality: string;
  region: string;
  country: string;
  lat: number;
  lng: number;
  maps: string;
  check_in: string;
  check_out: string;
  day_hours: string;
  price_from: number;
  price_to: number;
  service_note: string;
  child_note: string;
  couples_note: string;
  wa_home: string;
  footer_bn: string;
  book_bn: string;
  stay_bn: string;
  couples_bn: string;
  day_bn: string;
  amenities: string[];
}

export interface ImgFile {
  src: string;
  w: number;
  h: number;
}

export interface PhotoSet {
  thumb: ImgFile;
  card: ImgFile;
  /** 300x225 room-list file for high-density phones (scripts/room-cards.mjs). */
  mid?: ImgFile;
  hero: {
    avif: string;
    webp: string;
    avifLarge: string;
    webpLarge: string;
    w: number;
    h: number;
    largeW: number;
    largeH: number;
  };
  portrait?: {
    avif: string;
    webp: string;
    w: number;
    h: number;
  };
  /** Desktop-only widths. Absent for photos that have no hi-res master yet. */
  desktop?: DesktopVariant[];
}

export const site = readYaml('content/site.yml') as Site;

const roomDir = path.join(root, 'content/rooms');
export const rooms: Room[] = fs
  .readdirSync(roomDir)
  .filter((name) => name.endsWith('.yml') && !name.includes('.details.'))
  .map((name) => readYaml(`content/rooms/${name}`) as Room)
  .sort((a, b) => a.order - b.order);

for (const room of rooms) {
  for (const key of ['slug', 'title', 'price_bdt', 'photo', 'body', 'seo_title'] as const) {
    if (room[key] === undefined || room[key] === '') throw new Error(`Room ${room.slug || 'unknown'} is missing ${key}`);
  }
}

export const day = readYaml('content/day.yml');
export const eat = readYaml('content/eat.yml');
export const grounds = readYaml('content/grounds.yml');
export const gallery = readYaml('content/gallery.yml');
export const policies = readYaml('content/policies.yml');
export const legal = readYaml('content/legal.yml');

const manifestPath = path.join(root, 'src/generated/images.json');
if (!fs.existsSync(manifestPath)) {
  throw new Error('Missing src/generated/images.json. Run npm run images first.');
}
export const photos = JSON.parse(fs.readFileSync(manifestPath, 'utf8')) as Record<string, PhotoSet>;

export function photo(id: string): PhotoSet {
  const found = photos[id];
  if (!found) throw new Error(`No image exported for "${id}". Check scripts/images.mjs and the masters folder.`);
  const extra = desktop.hero?.[id];
  if (!extra?.variants?.length) return found;
  const variants = extra.variants.filter((variant) => variant.w > extra.mobileMax && variant.w <= extra.nativeW);
  return { ...found, desktop: variants };
}

export { heroPreload } from './desktop';

export function bdt(amount: number): string {
  return `BDT ${amount.toLocaleString('en-GB')}`;
}

export function taka(amount: number): string {
  return `৳${amount.toLocaleString('en-GB')}`;
}

export function waLink(text: string): string {
  return `https://wa.me/${site.whatsapp_e164}?text=${encodeURIComponent(text)}`;
}

export function roomWa(title: string): string {
  return waLink(
    `আসসালামু আলাইকুম, I would like to book ${title}.\nDates: ____ to ____\nGuests: __ adults, __ children\nName:`,
  );
}

export function mailLink(subject: string): string {
  return `mailto:${site.email}?subject=${encodeURIComponent(subject)}`;
}

export const homeWa = waLink(site.wa_home);

/** Page-specific WhatsApp message; see `wa:` in content/site.yml. */
export function pageWa(kind: 'day' | 'eat' | 'grounds' | 'location' | 'policies'): string {
  const text = (site as any).wa?.[kind];
  if (!text) throw new Error(`content/site.yml has no wa.${kind}`);
  return waLink(text);
}

/** "4.2 on Google from 1,200+ reviews": rounds the count down to the hundred. */
export function googleRating(locale: 'en' | 'bn' = 'en'): string {
  const rating = String((site as any).google_rating);
  const count = Math.floor((site as any).google_reviews / 100) * 100;
  if (locale === 'bn') {
    const bn = (text: string) => text.replace(/[0-9]/g, (digit) => '০১২৩৪৫৬৭৮৯'[Number(digit)]);
    return `গুগলে ${bn(count.toLocaleString('en-GB'))}-র বেশি রিভিউতে ${bn(rating)} রেটিং`;
  }
  return `${rating} on Google from ${count.toLocaleString('en-GB')}+ reviews`;
}

export interface GalleryPhoto {
  id: string;
  alt: string;
  w: number;
  h: number;
  full?: string;
  caption?: string;
  /** Pixel size of the existing AVIF, when it differs from the 400px WebP. */
  sw?: number;
  sh?: number;
}

export function roomGallery(slug: string): GalleryPhoto[] {
  const rel = `content/galleries/${slug}.yml`;
  if (!fs.existsSync(path.join(root, rel))) return [];
  return (readYaml(rel).photos || []) as GalleryPhoto[];
}

export function liveGallery(): GalleryPhoto[] {
  const rel = 'content/gallery-live.yml';
  if (!fs.existsSync(path.join(root, rel))) return [];
  return (readYaml(rel).photos || []) as GalleryPhoto[];
}

export interface RoomDetails {
  spec: { label: string; value: string }[];
  amenities: string[];
  more: string;
}

export function roomDetails(slug: string): RoomDetails | null {
  const rel = `content/rooms/${slug}.details.yml`;
  if (!fs.existsSync(path.join(root, rel))) return null;
  return readYaml(rel) as RoomDetails;
}

export function siblings(slug: string, count = 3): Room[] {
  const index = rooms.findIndex((room) => room.slug === slug);
  const list: Room[] = [];
  for (let step = 1; list.length < count && step < rooms.length; step++) {
    list.push(rooms[(index + step) % rooms.length]);
  }
  return list;
}
