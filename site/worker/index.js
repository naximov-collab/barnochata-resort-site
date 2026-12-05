// Barnochata's Worker. Everything is served from the static files in dist/, except POST /e:
// public/site.js sends one beacon there when a visitor taps WhatsApp, Call, email, directions,
// the deposit note or the Google reviews link. Each tap becomes one row in Workers Analytics
// Engine: button, place on the page, page path, country and device type. No cookies, no IP
// address, nothing that identifies a person. scripts/taps.mjs reads the counts back.

const NAMES = new Set(['whatsapp', 'call', 'email', 'directions', 'deposit', 'reviews']);
const LOCATIONS = new Set(['mobile_bar', 'quick_actions', 'desktop_strip', 'booking', 'header', 'footer', 'page']);
const ORIGINS = new Set(['https://barnochata.com', 'https://barnochata-preview.your-subdomain.workers.dev']);

function device(userAgent) {
  if (/iPad|Tablet/i.test(userAgent)) return 'tablet';
  if (/Mobi|Android|iPhone/i.test(userAgent)) return 'mobile';
  return 'desktop';
}

async function tap(request, env) {
  if (request.method !== 'POST') return new Response(null, { status: 405, headers: { Allow: 'POST' } });
  if (!ORIGINS.has(request.headers.get('Origin') || '')) return new Response(null, { status: 403 });
  const text = await request.text();
  if (text.length > 512) return new Response(null, { status: 413 });
  let body;
  try { body = JSON.parse(text); } catch { return new Response(null, { status: 400 }); }
  const name = String(body.n || '');
  if (!NAMES.has(name)) return new Response(null, { status: 400 });
  const place = LOCATIONS.has(body.l) ? body.l : 'page';
  const page = /^\/[\w\-/]{0,120}$/.test(body.p || '') ? body.p : '/';
  env.TAPS?.writeDataPoint({
    blobs: [name, place, page, request.cf?.country || '', device(request.headers.get('User-Agent') || '')],
    doubles: [1],
    indexes: [name],
  });
  return new Response(null, { status: 204, headers: { 'Cache-Control': 'no-store' } });
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname === '/e') return tap(request, env);
    return env.ASSETS.fetch(request);
  },
};
