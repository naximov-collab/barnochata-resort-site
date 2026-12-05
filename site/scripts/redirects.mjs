import fs from 'node:fs';
import path from 'node:path';

import { fileURLToPath } from 'node:url';
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

const lines = [
  '# Old Shopify URLs. Specific rules first; splats after. 301.',
  '# www.barnochata.com is a separate Worker (www-redirect/). Workers static assets reject absolute URLs here (error 100324).',
];

function add(from, to) {
  lines.push(`${from} ${to} 301`);
  const leaf = from.split('/').pop() || '';
  if (!from.includes('*') && !from.startsWith('http') && !leaf.includes('.')) {
    lines.push(`${from}/ ${to} 301`);
  }
}

const rooms = {
  '/products/akashmoni': '/stay/akashmoni/',
  '/products/shornali-private-cottage': '/stay/shornali/',
  '/products/shymoli-diplai-suites': '/stay/shymoli-dipali/',
  '/products/shymoli-dipali-suites': '/stay/shymoli-dipali/',
  '/products/banalota-sheen': '/stay/banalota/',
  '/products/nilanjona': '/stay/nilanjona/',
  '/products/sreenagor-kothir-suites': '/stay/sreenagor/',
  '/products/room-1': '/stay/mitali/',
};

for (const [from, to] of Object.entries(rooms)) add(from, to);

const pages = {
  '/pages/rooms-and-suites': '/stay/',
  '/pages/day-visits': '/day/',
  '/pages/restaurant': '/eat/',
  '/pages/starters': '/eat/',
  '/pages/soups-barnochata-resort': '/eat/',
  '/pages/grilled-chicken-and-fish-barnochata-resort': '/eat/',
  '/pages/mains-barnochata-resort': '/eat/',
  '/pages/vegetables-barnochata-resort': '/eat/',
  '/pages/rice-noodles-barnochata-resort': '/eat/',
  '/pages/rice-biryani-barnochata-resort': '/eat/',
  '/pages/meat-and-fish-barnochata-resort': '/eat/',
  '/pages/bhorta-barnochata-resort': '/eat/',
  '/pages/sweets-and-pitha-barnochata-resort': '/eat/',
  '/pages/the-grounds': '/grounds/',
  '/pages/facilities': '/grounds/',
  '/pages/services': '/grounds/',
  '/pages/faq': '/faq/',
  '/pages/contact': '/contact/',
  '/pages/pages': '/',
};

for (const [from, to] of Object.entries(pages)) add(from, to);

add('/blogs/news', '/');
add('/blogs/travel-tips', '/');
add('/blogs/travel-tips/weekend-getaways-near-dhaka-why-this-resort-is-the-perfect-escape', '/weekend/');
add('/blogs/travel-tips/top-activities-amenities-at-barnochata-a-family-friendly-resort-near-dhaka', '/family/');
add('/blogs/travel-tips/exploring-nature-eco-friendly-practices-at-barnochata-resort', '/grounds/');
add('/blogs/travel-tips/planning-the-perfect-corporate-retreat-or-team-outing', '/corporate/');
add('/blogs/travel', '/');
add('/blogs', '/');

add('/collections/frontpage', '/');
add('/collections/accommodation', '/stay/');
add('/collections/all', '/stay/');
add('/collections', '/stay/');

add('/policies/privacy-policy', '/privacy/');
add('/policies/terms-of-service', '/terms/');
add('/policies/refund-policy', '/policies/');
add('/policies/shipping-policy', '/policies/');
add('/policies/legal-notice', '/terms/');
add('/policies/subscription-policy', '/');

add('/cart', '/contact/');
add('/checkout', '/contact/');
add('/account', '/contact/');
add('/search', '/stay/');
add('/password', '/');
add('/bn-bd', '/bn/');
add('/en', '/');

add('/sitemap_products_1.xml', '/sitemap.xml');
add('/sitemap_pages_1.xml', '/sitemap.xml');
add('/sitemap_collections_1.xml', '/sitemap.xml');
add('/sitemap_blogs_1.xml', '/sitemap.xml');
add('/sitemap_agentic_discovery.xml', '/sitemap.xml');
add('/agents.md', '/');

// Permanent trailing-slash redirects for every built folder page. Without these the
// asset handler (auto-trailing-slash) answers /stay with a 307.
const roomSlugs = fs.readdirSync(path.join(root, 'content/rooms'))
  .filter((name) => name.endsWith('.yml') && !name.endsWith('.details.yml'))
  .map((name) => name.replace(/\.yml$/, ''));
const newPages = ['corporate', 'picnic', 'family', 'couples', 'faq'];
const bnPages = ['bn', 'bn/stay', 'bn/day', 'bn/location', 'bn/contact', ...newPages.map((page) => `bn/${page}`)];
for (const page of ['stay', 'day', 'eat', 'grounds', 'gallery', 'location', 'policies', 'contact', 'privacy', 'terms', ...newPages, ...bnPages, ...roomSlugs.map((slug) => `stay/${slug}`)]) {
  lines.push(`/${page} /${page}/ 301`);
}
// Old Shopify CDN images (e.g. /cdn/shop/files/2_February_result.jpg).
lines.push('/cdn/shop/* / 301');

lines.push('/products /stay/ 301');
lines.push('/products/ /stay/ 301');
lines.push('/products/* /stay/ 301');
lines.push('/collections/* /stay/ 301');
lines.push('/pages/* / 301');
lines.push('/blogs/* / 301');
lines.push('/policies/:extra /policies/ 301');
lines.push('/account/* /contact/ 301');
lines.push('/checkouts/* /contact/ 301');
lines.push('/recommendations/* /stay/ 301');

fs.writeFileSync(path.join(root, 'public/_redirects'), lines.join('\n') + '\n');
console.log('redirects', lines.filter((line) => line && !line.startsWith('#')).length);
