// Regenerates public/og.png from the headline. Run: npm run og
import { chromium } from '@playwright/test';
import { readFileSync } from 'node:fs';

const font = (subset) =>
  readFileSync(`node_modules/@fontsource/bai-jamjuree/files/bai-jamjuree-${subset}-600-normal.woff2`).toString('base64');
const { lines } = JSON.parse(readFileSync('src/data/headline-ocr.json', 'utf8'));

const html = `<meta charset="utf-8"><style>
@font-face{font-family:B;src:url(data:font/woff2;base64,${font('latin')});unicode-range:U+0-24F,U+2000-206F}
@font-face{font-family:B;src:url(data:font/woff2;base64,${font('thai')});unicode-range:U+E00-E7F}
body{margin:0;width:1200px;height:630px;box-sizing:border-box;padding:78px 64px;background:#fbdde3;color:#1b2a8c;font:600 70px/1.2 B}
div{display:table;position:relative;border:3px solid #2440e0;padding:4px 16px 8px;margin-bottom:34px;white-space:nowrap}
small{position:absolute;right:-3px;bottom:100%;background:#2440e0;color:#fff;font-size:19px;line-height:1.3;padding:0 9px}
</style>${lines.map((l) => `<div>${l.text}<small>${l.confidence}</small></div>`).join('')}`;

const browser = await chromium.launch({ executablePath: process.env.PLAYWRIGHT_CHROMIUM_PATH || undefined });
const page = await browser.newPage({ viewport: { width: 1200, height: 630 } });
await page.setContent(html);
await page.evaluate(() => document.fonts.ready);
await page.screenshot({ path: 'public/og.png' });
await browser.close();
