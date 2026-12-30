import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';

const BASE = '/Portfolio/';
const ORIGIN = 'https://ratthabhumi.github.io';

const files = (dir: string): string[] =>
  readdirSync(dir).flatMap((f) => {
    const path = join(dir, f);
    return statSync(path).isDirectory() ? files(path) : [path];
  });

/** Read from the build, so a new Markdown case study is tested without editing this file. */
const pages = files('dist')
  .filter((f) => f.endsWith('index.html'))
  .map((f) => BASE + f.slice('dist/'.length, -'index.html'.length));

for (const path of pages) {
  test.describe(path, () => {
    test('has complete metadata', async ({ page }) => {
      expect((await page.goto(path))?.status()).toBe(200);
      await expect(page).toHaveTitle(/Ratthabhumi Peansukmanee/);
      await expect(page.locator('h1')).toHaveCount(1);
      const content = (selector: string) => page.locator(selector).getAttribute('content');
      const description = (await content('meta[name="description"]')) ?? '';
      expect(description.length).toBeGreaterThan(40);
      expect(description.length).toBeLessThanOrEqual(200);
      expect(await page.locator('link[rel="canonical"]').getAttribute('href')).toBe(ORIGIN + path);
      const image = (await content('meta[property="og:image"]'))!;
      expect(image.startsWith(ORIGIN + BASE)).toBe(true);
      expect((await page.request.get(image.replace(ORIGIN, ''))).status()).toBe(200);
    });

    test('has no broken internal links or images', async ({ page }) => {
      await page.goto(path);
      const targets = await page.evaluate(() =>
        [...document.querySelectorAll<HTMLElement>('a[href], img[src], link[href]')]
          .map((el) => (el as HTMLAnchorElement).href || (el as HTMLImageElement).src)
          .filter((u) => u.startsWith(location.origin)),
      );
      for (const target of new Set(targets)) {
        const { pathname, hash } = new URL(target);
        expect(pathname, 'internal links must include the base path').toMatch(/^\/Portfolio\//);
        expect((await page.request.get(pathname)).status(), target).toBe(200);
        if (hash && pathname === path) await expect(page.locator(`[id="${decodeURIComponent(hash.slice(1))}"]`)).toHaveCount(1);
      }
    });

    test('passes automated accessibility checks', async ({ page }) => {
      await page.goto(path);
      const { violations } = await new AxeBuilder({ page }).analyze();
      expect(violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target).join(' | ')}`)).toEqual([]);
    });

    for (const width of [320, 390, 768, 1440]) {
      test(`fits a ${width}px screen`, async ({ page }) => {
        await page.setViewportSize({ width, height: 800 });
        await page.goto(path);
        expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
      });
    }

    test('loads without errors or third-party requests, and with little script', async ({ page, baseURL }) => {
      const problems: string[] = [];
      page.on('console', (m) => m.type() === 'error' && problems.push(m.text()));
      page.on('pageerror', (e) => problems.push(e.message));
      page.on('request', (r) => {
        if (new URL(r.url()).origin !== new URL(baseURL!).origin) problems.push(`third party: ${r.url()}`);
      });
      await page.goto(path, { waitUntil: 'networkidle' });
      expect(problems).toEqual([]);
      const script = await page.evaluate(() =>
        (performance.getEntriesByType('resource') as PerformanceResourceTiming[])
          .filter((r) => r.name.endsWith('.js'))
          .reduce((sum, r) => sum + r.decodedBodySize, 0),
      );
      // Only the home page has script files, for the Proof Lab, the skill search and the page check.
      expect(script).toBeLessThanOrEqual(path === BASE ? 30_000 : 0);
    });
  });
}

test.describe('on a touch screen', () => {
  test.use({ hasTouch: true, isMobile: true, viewport: { width: 390, height: 844 } });

  test('a contact link does not stay highlighted after a tap', async ({ page }) => {
    await page.goto(BASE + 'contact/');
    const link = page.locator('.reach li a').first();
    await link.evaluate((a) => a.addEventListener('click', (e) => e.preventDefault()));
    await link.tap();
    await expect(link).toHaveCSS('background-color', 'rgba(0, 0, 0, 0)');
  });
});

test('the drawing never covers the contact headline', async ({ page }) => {
  for (const path of [BASE, BASE + 'contact/']) {
    await page.goto(path);
    for (const width of [320, 768, 959, 960, 1024, 1100, 1199, 1200, 1280, 1440, 1920]) {
      await page.setViewportSize({ width, height: 800 });
      const covered = await page.locator('.reach').evaluate((section) => {
        const image = section.querySelector('img')!.getBoundingClientRect();
        const text = document.createRange();
        text.selectNodeContents(section.querySelector('.display')!);
        return [...text.getClientRects()].some(
          (line) => line.right > image.left && line.left < image.right && line.bottom > image.top && line.top < image.bottom,
        );
      });
      expect(covered, `${path} at ${width}px`).toBe(false);
    }
  }
});

test('keyboard users can skip to the content', async ({ page }) => {
  await page.goto(BASE);
  await page.keyboard.press('Tab');
  await expect(page.getByRole('link', { name: 'Skip to content' })).toBeFocused();
  // The ring is drawn inside the dark box, so it shows on every page color.
  await expect(page.locator('.skip')).toHaveCSS('outline-color', 'rgb(255, 255, 255)');
  await expect(page.locator('.skip')).toHaveCSS('outline-offset', '-6px');
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL(/#main$/);
});

test('the CV downloads as a PDF', async ({ request }) => {
  const cv = 'Ratthabhumi_Peansukmanee_CV.pdf';
  test.skip(!existsSync(`public/${cv}`), 'no CV in public/');
  const response = await request.get(BASE + cv);
  expect(response.status()).toBe(200);
  expect((await response.body()).subarray(0, 5).toString()).toBe('%PDF-');
});

test('the sitemap lists every page and robots.txt points to it', async ({ request }) => {
  const sitemap = await (await request.get(`${BASE}sitemap-0.xml`)).text();
  for (const path of pages) expect(sitemap).toContain(`<loc>${ORIGIN}${path}</loc>`);
  expect(await (await request.get(`${BASE}robots.txt`)).text()).toContain(`${ORIGIN}${BASE}sitemap-index.xml`);
});

test('the build holds no secrets or restricted project names', () => {
  const secret = /ghp_|github_pat_|sk-[a-z0-9]{16}|AKIA[0-9A-Z]{16}|AIza[\w-]{30}|xox[bp]-|-----BEGIN|postgres(ql)?:\/\/|C:\\Users/i;
  // The names stay out of this public file. Example: RESTRICTED_NAMES='first|second' npm test
  const names = process.env.RESTRICTED_NAMES;
  for (const file of files('dist').filter((f) => /\.(html|css|js|json|xml|txt|svg)$/.test(f))) {
    const text = readFileSync(file, 'utf8');
    expect(text, file).not.toMatch(secret);
    if (names) expect(text, file).not.toMatch(new RegExp(names, 'i'));
  }
});
