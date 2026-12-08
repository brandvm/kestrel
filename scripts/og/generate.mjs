// Share images (og:image / twitter:image), 1200×630, one per page and one per article, written to public/og/.
// Run `npm run og` after changing a page's headline or adding an article, then commit the images.
// Renders an HTML template in headless Chrome and saves it as JPEG with sharp.
import { execFileSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import sharp from 'sharp';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '../..');
const out = join(root, 'public/og');
const chrome = process.env.CHROME_PATH ?? '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const url = (p) => pathToFileURL(join(root, p)).href;

/** key → what the image says. Keys match the file names the pages ask for. */
const pages = {
  home: { eyebrow: 'AI risk intelligence', title: 'See the threat long before the market does', sub: 'Live risk monitoring for funds, family offices and banks' },
  platform: { eyebrow: 'Platform', title: 'Your whole portfolio’s risk, in one view', sub: 'One live score per holding, alerts that explain themselves' },
  solutions: { eyebrow: 'Solutions', title: 'Built for the people who answer for the risk', sub: 'Hedge funds, asset managers, family offices and banks' },
  integrations: { eyebrow: 'Integrations', title: 'Connect your custodians and tools', sub: 'Brokers, custodians and CSV in, alerts out to where your team works' },
  company: { eyebrow: 'Company', title: 'We watch the field, so you can see further', sub: 'The early warning, not the trade' },
  resources: { eyebrow: 'Resources', title: 'Reading for people who answer for the risk', sub: 'Field notes on positioning, rates, liquidity and reporting' },
  contact: { eyebrow: 'Book a demo', title: 'See your portfolio’s risk in 20 minutes', sub: 'Your own risk score and the alerts Kestrel would send today' },
  privacy: { eyebrow: 'Legal', title: 'Privacy Policy', sub: 'We collect as little as we can, keep it only as long as we need it, and never sell it' },
  terms: { eyebrow: 'Legal', title: 'Terms of Use', sub: 'The ground rules for using our website and the Kestrel platform' },
};

// Articles: read title, audience, minutes and cover from each entry's frontmatter.
const dir = join(root, 'src/content/resources');
const field = (fm, k) => fm.match(new RegExp(`^${k}:\\s*"?(.*?)"?\\s*$`, 'm'))?.[1];
const articles = Object.fromEntries(readdirSync(dir).filter((f) => f.endsWith('.md')).map((f) => {
  const fm = readFileSync(join(dir, f), 'utf8').split('---')[1];
  const cover = resolve(dir, field(fm, 'cover'));
  return [`resources/${f.replace(/\.md$/, '')}`, {
    eyebrow: `${field(fm, 'audience')} · ${field(fm, 'minutes')} min read`,
    title: field(fm, 'title'),
    cover: pathToFileURL(cover).href,
  }];
}));

const logo = readFileSync(join(root, 'src/assets/icons/logo.svg'), 'utf8');
const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');

const html = ({ eyebrow, title, sub, cover }) => `<!doctype html><html><head><meta charset="utf-8"><style>
@font-face { font-family: BDO; src: url(${url('public/fonts/BDOGrotesk-VF.woff2')}) format('woff2'); font-weight: 100 900; }
* { margin: 0; box-sizing: border-box; }
html, body { width: 1200px; height: 630px; overflow: hidden; }
body { position: relative; font-family: BDO, sans-serif; color: #452724; background: #f3ddd4 url(${url('src/assets/images/footer-landscape.webp')}) center 78% / cover no-repeat; }
body::before { content: ''; position: absolute; inset: 0; background: linear-gradient(180deg, #f6e4dccc 0%, #f6e4dc88 45%, #f6e4dc00 70%); }
.wrap { position: relative; height: 100%; padding: 64px 72px; display: flex; flex-direction: column; }
.top { display: flex; align-items: center; justify-content: space-between; }
.top svg { width: 150px; height: auto; display: block; }
.top svg path { fill: #452724; }
.site { font-size: 18px; font-weight: 500; letter-spacing: 0.01em; opacity: 0.7; }
.body { margin-top: 64px; display: flex; gap: 56px; align-items: flex-start; }
.text { flex: 1; }
.eyebrow { font-size: 17px; font-weight: 500; letter-spacing: 0.14em; text-transform: uppercase; color: #aa3b24; }
h1 { margin-top: 20px; font-weight: 500; font-size: ${cover ? 54 : 68}px; line-height: 1.04; letter-spacing: -0.035em; text-wrap: balance; max-width: ${cover ? 620 : 900}px; }
.sub { margin-top: 22px; font-size: 24px; line-height: 1.3; letter-spacing: -0.01em; opacity: 0.78; max-width: 760px; text-wrap: pretty; }
.card { flex: none; width: 340px; height: 340px; border-radius: 28px; overflow: hidden; background: #fbf6f4; box-shadow: 0 24px 60px -20px #45272455, 0 0 0 1px #45272414; }
.card img { width: 100%; height: 100%; object-fit: cover; display: block; }
</style></head><body><div class="wrap">
<div class="top">${logo}<span class="site">kestrelrisklabs.com</span></div>
<div class="body"><div class="text"><p class="eyebrow">${esc(eyebrow)}</p><h1>${esc(title)}</h1>${sub ? `<p class="sub">${esc(sub)}</p>` : ''}</div>
${cover ? `<div class="card"><img src="${cover}"></div>` : ''}</div>
</div></body></html>`;

const tmp = mkdtempSync(join(tmpdir(), 'kestrel-og-'));
try {
  for (const [key, data] of Object.entries({ ...pages, ...articles })) {
    const page = join(tmp, 'page.html');
    const png = join(tmp, 'shot.png');
    writeFileSync(page, html(data));
    execFileSync(chrome, ['--headless=new', '--disable-gpu', '--hide-scrollbars', '--allow-file-access-from-files',
      '--force-device-scale-factor=1', '--virtual-time-budget=3000', '--window-size=1200,630', `--screenshot=${png}`, pathToFileURL(page).href], { stdio: 'ignore' });
    const file = join(out, `${key}.jpg`);
    mkdirSync(dirname(file), { recursive: true });
    await sharp(png).resize(1200, 630).jpeg({ quality: 84, mozjpeg: true }).toFile(file);
    console.log('og/' + key + '.jpg');
  }
} finally {
  rmSync(tmp, { recursive: true, force: true });
}
