import fs from 'node:fs';
import path from 'node:path';

export interface DesktopVariant {
  w: number;
  h: number;
  avif: string;
  webp: string;
}

export interface DesktopEntry {
  source: string;
  sourceSha: string;
  nativeW: number;
  nativeH: number;
  /** Largest width a phone may download. Larger variants are desktop-only. */
  mobileMax: number;
  variants: DesktopVariant[];
}

export interface DesktopManifest {
  breakpoint: number;
  note?: string;
  hero: Record<string, DesktopEntry>;
  grounds: Record<string, DesktopEntry>;
  room: Record<string, DesktopEntry>;
  gallery: Record<string, DesktopEntry>;
}

const empty: DesktopManifest = {
  breakpoint: 1200,
  hero: {},
  grounds: {},
  room: {},
  gallery: {},
};

const file = path.join(process.cwd(), 'src/generated/desktop.json');
export const desktop: DesktopManifest = fs.existsSync(file)
  ? JSON.parse(fs.readFileSync(file, 'utf8'))
  : empty;

export type DesktopGroup = 'hero' | 'grounds' | 'room' | 'gallery';

/** Room ids match content/galleries. Gallery ids match gallery-live.yml. */
export function desktopSet(group: DesktopGroup, id: string): DesktopEntry | undefined {
  return desktop[group]?.[id];
}

/** Largest desktop-only AVIF, for a wide-screen lightbox. Phones keep the href. */
export function desktopLightbox(entry: DesktopEntry | undefined): string | undefined {
  if (!entry) return undefined;
  const big = entry.variants.filter((variant) => variant.w > entry.mobileMax);
  if (!big.length) return undefined;
  return [...big].sort((a, b) => b.w - a.w)[0].avif;
}

export function heroPreload(
  image: { hero: { avif: string; avifLarge: string; largeW: number }; desktop?: DesktopVariant[] },
  small?: string,
) {
  // Matches Hero.astro: a hero whose largest phone file is under 800px switches to the
  // desktop ladder from 641px, so preload that ladder's first step there instead.
  const early = image.hero.largeW < 800 && image.desktop?.length
    ? [...image.desktop].sort((a, b) => a.w - b.w).find((variant) => variant.w > image.hero.largeW)
    : undefined;
  return {
    small: small || image.hero.avif,
    large: early ? early.avif : image.hero.avifLarge,
    desktop: Boolean(image.desktop && image.desktop.length),
  };
}
