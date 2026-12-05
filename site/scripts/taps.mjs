// Weekly counts of taps on WhatsApp, Call, email, directions, the deposit note and the reviews
// link, as recorded by worker/index.js in Workers Analytics Engine (kept for 90 days).
//
//   node scripts/taps.mjs            last 28 days, live site
//   node scripts/taps.mjs 90         last 90 days
//   node scripts/taps.mjs 7 preview  the preview Worker's dataset
//
// Token: CF_API_TOKEN (a read-only "Account Analytics: Read" token) if set, otherwise the token
// wrangler saved when you logged in with `npx wrangler login`.
import fs from 'node:fs';

const account = 'af65fd909ef3664705f6728fb080b694';
const days = Math.max(1, Math.min(90, Number(process.argv[2]) || 28));
const dataset = process.argv[3] === 'preview' ? 'barnochata_taps_preview' : 'barnochata_taps';

function token() {
  if (process.env.CF_API_TOKEN) return process.env.CF_API_TOKEN;
  const file = `${process.env.APPDATA || `${process.env.HOME}/.config`}/xdg.config/.wrangler/config/default.toml`;
  const alt = `${process.env.HOME}/.wrangler/config/default.toml`;
  const text = fs.existsSync(file) ? fs.readFileSync(file, 'utf8') : fs.readFileSync(alt, 'utf8');
  return text.match(/oauth_token\s*=\s*"([^"]+)"/)[1];
}

async function sql(query) {
  const response = await fetch(`https://api.cloudflare.com/client/v4/accounts/${account}/analytics_engine/sql`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${token()}` },
    body: query,
  });
  const text = await response.text();
  if (!response.ok) throw new Error(`${response.status}: ${text.slice(0, 300)}`);
  return JSON.parse(text).data;
}

const since = `timestamp > NOW() - INTERVAL '${days}' DAY`;
const byWeek = await sql(`SELECT toStartOfWeek(timestamp) AS week, blob1 AS button, SUM(_sample_interval) AS taps
  FROM ${dataset} WHERE ${since} GROUP BY week, button ORDER BY week DESC, taps DESC FORMAT JSON`);
const byPlace = await sql(`SELECT blob1 AS button, blob2 AS place, blob5 AS device, SUM(_sample_interval) AS taps
  FROM ${dataset} WHERE ${since} GROUP BY button, place, device ORDER BY taps DESC FORMAT JSON`);
const byPage = await sql(`SELECT blob3 AS page, SUM(_sample_interval) AS taps
  FROM ${dataset} WHERE ${since} AND blob1 IN ('whatsapp', 'call') GROUP BY page ORDER BY taps DESC LIMIT 15 FORMAT JSON`);

console.log(`Taps in the last ${days} days (${dataset})\n`);
console.log('By week (date the week starts)');
console.table(byWeek.map((row) => ({ week: String(row.week).slice(0, 10), button: row.button, taps: Number(row.taps) })));
console.log('By button, place on the page and device');
console.table(byPlace.map((row) => ({ button: row.button, place: row.place, device: row.device, taps: Number(row.taps) })));
console.log('WhatsApp and Call taps by page');
console.table(byPage.map((row) => ({ page: row.page, taps: Number(row.taps) })));
