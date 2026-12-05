import type { APIRoute } from 'astro';
import { englishPages, bnPages, alternates } from '../lib/routes';

// lastmod is the build date: every page is rebuilt on each deploy.
const lastmod = new Date().toISOString().slice(0, 10);
const origin = 'https://barnochata.com';

export const GET: APIRoute = () => {
  const paths = [...englishPages, ...bnPages];
  const body = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${paths
  .map((path) => {
    const alt = alternates(path);
    const links = alt
      ? `\n    <xhtml:link rel="alternate" hreflang="en" href="${origin}${alt.en}"/>\n    <xhtml:link rel="alternate" hreflang="bn" href="${origin}${alt.bn}"/>\n    <xhtml:link rel="alternate" hreflang="x-default" href="${origin}${alt.en}"/>\n  `
      : '';
    return `  <url><loc>${origin}${path}</loc><lastmod>${lastmod}</lastmod>${links}</url>`;
  })
  .join('\n')}
</urlset>
`;
  return new Response(body, { headers: { 'Content-Type': 'application/xml; charset=utf-8' } });
};
