// Regenerates public/og.png, the image shown when the site is shared. Run: npm run og
import { chromium } from '@playwright/test';
import { readFileSync } from 'node:fs';

const base64 = (path) => readFileSync(path).toString('base64');

const html = `<meta charset="utf-8"><style>
@font-face{font-family:D;src:url(data:font/woff2;base64,${base64('src/assets/fonts/archivo-display.woff2')})}
body{margin:0;width:1200px;height:630px;position:relative;overflow:hidden;background:#1f3fe0;color:#fff}
img{position:absolute;right:10px;bottom:0;height:600px}
h1{position:absolute;left:54px;top:46px;margin:0;font:800 142px/.85 D;letter-spacing:-.012em;word-spacing:.05em;text-transform:uppercase}
p{position:absolute;left:58px;bottom:44px;margin:0;font:800 34px/1 D}
</style><img src="data:image/png;base64,${base64('src/assets/people/portrait.png')}">
<h1>I build<br>systems.<br>I prove<br>they work.</h1><p>Ratthabhumi Peansukmanee</p>`;

const browser = await chromium.launch({ executablePath: process.env.PLAYWRIGHT_CHROMIUM_PATH || undefined });
const page = await browser.newPage({ viewport: { width: 1200, height: 630 } });
await page.setContent(html);
await page.evaluate(() => document.fonts.ready);
await page.screenshot({ path: 'public/og.png' });
await browser.close();
