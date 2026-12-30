// Regenerates the images shown when a page is shared. Run: npm run og
// public/og.png is the default. public/og/<project>.png is used by that case study.
import { chromium } from '@playwright/test';
import { mkdirSync, readFileSync } from 'node:fs';
import { parse } from 'yaml';

const base64 = (path) => readFileSync(path).toString('base64');

const html = `<meta charset="utf-8"><style>
@font-face{font-family:D;src:url(data:font/woff2;base64,${base64('src/assets/fonts/archivo-display.woff2')})}
body{margin:0;width:1200px;height:630px;position:relative;overflow:hidden;background:#1f3fe0;color:#fff}
img{position:absolute;right:10px;bottom:0;height:600px}
h1{position:absolute;left:54px;top:46px;margin:0;font:800 142px/.85 D;letter-spacing:-.012em;word-spacing:.05em;text-transform:uppercase}
p{position:absolute;left:58px;bottom:44px;margin:0;font:800 34px/1 D}
</style><img src="data:image/png;base64,${base64('src/assets/people/portrait.png')}">
<h1>I build<br>systems.<br>I prove<br>they work.</h1><p>Ratthabhumi Peansukmanee</p>`;

/** The part of each screenshot to show: scale, then how far to move it left and up, in pixels of the share image. */
const crops = {
  'ocr-center': { image: 'ocr-center/review-formulas.png', width: 1010, left: 183, top: 0 },
  deeptraffic: { image: 'deeptraffic/forecast.png', width: 1130, left: 18, top: 617 },
  eims: { image: 'eims/log-analyzer.png', width: 1300, left: 270, top: 82 },
};

const projectHtml = (id, { image, width, left, top }) => {
  const { title, tagline } = parse(readFileSync(`src/content/projects/${id}.md`, 'utf8').split(/^---$/m)[1]);
  return `<meta charset="utf-8"><style>
@font-face{font-family:D;src:url(data:font/woff2;base64,${base64('src/assets/fonts/archivo-display.woff2')})}
body{margin:0;width:1200px;height:630px;position:relative;overflow:hidden;background:#1f3fe0;color:#fff;font:800 40px/1.08 D}
div{position:absolute;left:432px;top:0;right:0;bottom:0;overflow:hidden;background:#fff}
img{position:absolute;width:${width}px;left:${-left}px;top:${-top}px}
h1{position:absolute;left:44px;top:48px;margin:0;font:800 72px/.95 D;letter-spacing:-.012em}
p{position:absolute;left:46px;top:158px;width:350px;margin:0}
small{position:absolute;left:46px;bottom:44px;font-size:27px}
</style><h1>${title}</h1><p>${tagline}</p><small>Ratthabhumi Peansukmanee</small>
<div><img src="data:image/png;base64,${base64(`src/assets/projects/${image}`)}"></div>`;
};

const browser = await chromium.launch({ executablePath: process.env.PLAYWRIGHT_CHROMIUM_PATH || undefined });
const page = await browser.newPage({ viewport: { width: 1200, height: 630 } });
await page.setContent(html);
await page.evaluate(() => document.fonts.ready);
await page.screenshot({ path: 'public/og.png' });
mkdirSync('public/og', { recursive: true });
for (const [id, crop] of Object.entries(crops)) {
  await page.setContent(projectHtml(id, crop));
  await page.evaluate(() => document.fonts.ready);
  await page.screenshot({ path: `public/og/${id}.png` });
}
await browser.close();
