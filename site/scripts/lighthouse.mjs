import fs from 'node:fs';
import path from 'node:path';
import lighthouse from 'lighthouse';
import * as chromeLauncher from 'chrome-launcher';

const args = Object.fromEntries(process.argv.slice(2).map((arg) => {
  const [key, value] = arg.replace(/^--/, '').split('=');
  return [key, value ?? 'true'];
}));

const outDir = args.out || '/tmp/lh-out';
fs.mkdirSync(outDir, { recursive: true });

const measuredRtt = Number(args.rtt || 0);
const cpu = Number(args.cpu || 4);

function profile(name, downMbps, upKbps, targetRtt) {
  const downBytesPerSec = (downMbps * 1_000_000) / 8;
  const upBytesPerSec = (upKbps * 1000) / 8;
  return {
    name,
    downloadThroughputKbps: (downBytesPerSec * 8) / 1024,
    uploadThroughputKbps: (upBytesPerSec * 8) / 1024,
    requestLatencyMs: Math.max(0, Math.round(targetRtt - measuredRtt)),
    cpuSlowdownMultiplier: cpu,
    targetRtt,
  };
}

const profiles = {
  bd4g: profile('bd4g', 18, 6000, 70),
  bd3g: profile('bd3g', 1.6, 750, 300),
};

const sets = {
  live: {
    base: 'https://barnochata.com',
    pages: [
      ['home', '/'],
      ['room', '/products/akashmoni'],
      ['contact', '/pages/contact'],
    ],
    nets: ['bd4g', 'bd3g'],
    categories: ['performance'],
  },
  local: {
    base: args.base || 'http://127.0.0.1:4173',
    pages: [
      ['home', '/'],
      ['stay', '/stay/'],
      ['room', '/stay/akashmoni/'],
      ['akashmoni', '/stay/akashmoni/'],
      ['shornali', '/stay/shornali/'],
      ['shymoli', '/stay/shymoli-dipali/'],
      ['banalota', '/stay/banalota/'],
      ['nilanjona', '/stay/nilanjona/'],
      ['sreenagor', '/stay/sreenagor/'],
      ['mitali', '/stay/mitali/'],
      ['day', '/day/'],
      ['eat', '/eat/'],
      ['grounds', '/grounds/'],
      ['gallery', '/gallery/'],
      ['location', '/location/'],
      ['policies', '/policies/'],
      ['contact', '/contact/'],
      ['notfound', '/404.html'],
    ],
    nets: (args.nets || 'bd4g').split(','),
    categories: (args.categories || 'performance,accessibility,seo').split(','),
  },
};

const set = sets[args.set || 'live'];
const runs = Number(args.runs || 3);
const onlyPages = args.pages ? args.pages.split(',') : null;
const pages = set.pages.filter(([name]) => !onlyPages || onlyPages.includes(name));

function config(throttling, categories) {
  return {
    extends: 'lighthouse:default',
    settings: {
      formFactor: 'mobile',
      screenEmulation: { mobile: true, width: 412, height: 823, deviceScaleFactor: 1.75, disabled: false },
      throttlingMethod: 'devtools',
      throttling,
      onlyCategories: categories,
      disableFullPageScreenshot: true,
      maxWaitForFcp: 60000,
      maxWaitForLoad: 90000,
    },
  };
}

function pick(lhr) {
  const audits = lhr.audits;
  const items = audits['resource-summary']?.details?.items || [];
  const script = items.find((item) => item.resourceType === 'script') || {};
  const requests = audits['network-requests']?.details?.items || [];
  const score = (name) => (lhr.categories[name] ? Math.round(lhr.categories[name].score * 100) : null);
  return {
    performance: score('performance'),
    accessibility: score('accessibility'),
    seo: score('seo'),
    fcp: audits['first-contentful-paint']?.numericValue ?? null,
    lcp: audits['largest-contentful-paint']?.numericValue ?? null,
    tbt: audits['total-blocking-time']?.numericValue ?? null,
    cls: audits['cumulative-layout-shift']?.numericValue ?? null,
    si: audits['speed-index']?.numericValue ?? null,
    bytes: audits['total-byte-weight']?.numericValue ?? null,
    requests: requests.length,
    jsBytes: script.transferSize || 0,
    finalUrl: lhr.finalDisplayedUrl || lhr.finalUrl,
    lighthouse: lhr.lighthouseVersion,
  };
}

const summaryPath = path.join(outDir, 'runs.json');
const rows = fs.existsSync(summaryPath) ? JSON.parse(fs.readFileSync(summaryPath, 'utf8')) : [];
const chrome = await chromeLauncher.launch({
  chromePath: '/usr/bin/google-chrome',
  chromeFlags: ['--headless=new', '--no-sandbox', '--disable-gpu', '--disable-dev-shm-usage'],
});

try {
  for (const netName of set.nets) {
    const throttling = profiles[netName];
    for (const [pageName, pagePath] of pages) {
      for (let n = 1; n <= runs; n++) {
        const id = `${pageName}-${netName}-${n}`;
        if (rows.some((row) => row.id === id && row.ok)) {
          console.log('skip', id);
          continue;
        }
        const url = new URL(pagePath, set.base).href;
        console.log('run', id, url);
        const started = Date.now();
        try {
          const result = await lighthouse(url, { port: chrome.port, logLevel: 'error' }, config(throttling, set.categories));
          const row = { id, page: pageName, net: netName, n, ok: true, ms: Date.now() - started, throttling, ...pick(result.lhr) };
          rows.push(row);
          fs.writeFileSync(summaryPath, JSON.stringify(rows, null, 2));
          console.log(' ok', id, 'perf', row.performance, 'a11y', row.accessibility, 'seo', row.seo, 'lcp', Math.round(row.lcp || 0));
        } catch (error) {
          const row = { id, page: pageName, net: netName, n, ok: false, error: String(error && error.stack || error) };
          rows.push(row);
          fs.writeFileSync(summaryPath, JSON.stringify(rows, null, 2));
          console.error(' fail', id, row.error.split('\n')[0]);
        }
      }
    }
  }
} finally {
  await chrome.kill();
}
console.log('done', summaryPath);
