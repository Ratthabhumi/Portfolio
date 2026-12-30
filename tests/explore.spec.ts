import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';
import { readdirSync } from 'node:fs';

const HOME = '/Portfolio/';
const pages = [HOME, ...readdirSync('dist/projects', { withFileTypes: true }).filter((d) => d.isDirectory()).map((d) => `${HOME}projects/${d.name}/`)];

for (const path of pages) {
  test(`${path}: technical details open, fit and are accessible`, async ({ page }) => {
    await page.goto(path);
    const all = page.locator('.explore');
    expect(await all.count()).toBeGreaterThan(0);
    for (const one of await all.all()) {
      const summary = one.locator('summary');
      await expect(one.locator('.explore-body')).toBeHidden();
      // The far right end has to work too, not only the words and the arrow.
      const box = (await summary.boundingBox())!;
      await summary.click({ position: { x: box.width - 4, y: box.height / 2 } });
      await expect(one.locator('.explore-body')).toBeVisible();
      await expect(summary).toContainText('Hide technical details');
      await summary.press('Enter');
      await expect(one.locator('.explore-body')).toBeHidden();
      await summary.press('Space');
      await expect(one.locator('.explore-body')).toBeVisible();
    }
    for (const width of [320, 390, 768, 1440]) {
      await page.setViewportSize({ width, height: 800 });
      expect(await page.evaluate(() => document.documentElement.scrollWidth), `at ${width}`).toBeLessThanOrEqual(width);
    }
    const { violations } = await new AxeBuilder({ page }).analyze();
    expect(violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target).join(' | ')}`)).toEqual([]);
  });
}

test('a link to a heading inside closed details opens them', async ({ page }) => {
  await page.goto(`${HOME}projects/eims/#what-went-wrong`);
  await expect(page.locator('#what-went-wrong')).toBeInViewport();
});

test('the skill search filters by skill and by project, and says how many are left', async ({ page }) => {
  await page.goto(HOME);
  const shown = page.locator('[data-skill]:visible strong');
  const all = await shown.count();
  await page.getByLabel('Search skills or projects').fill('fortigate');
  await expect(shown).toHaveText(['Fortinet FortiGate and FortiAnalyzer']);
  await expect(page.locator('#skill-count')).toHaveText(`1 of ${all} skills`);
  await page.getByLabel('Search skills or projects').fill('bitlocker_check');
  await expect(shown).toHaveText(['BitLocker', 'PowerShell']);
  await page.getByLabel('Search skills or projects').fill('cobol');
  await expect(page.locator('#skill-count')).toContainText('No match');
  await page.getByLabel('Search skills or projects').fill('');
  await expect(shown).toHaveCount(all);
});

test('no skill is listed twice', async ({ page }) => {
  await page.goto(HOME);
  const names = await page.locator('[data-skill] strong').allTextContents();
  expect(new Set(names).size).toBe(names.length);
});

test('nothing moves when the visitor asks for reduced motion', async ({ page }) => {
  await page.goto(HOME);
  expect(await page.evaluate(() => document.getAnimations().length)).toBe(0);
  await page.locator('.explore summary').first().click();
  expect(await page.evaluate(() => document.getAnimations().length)).toBe(0);
});

test('details, skills and the lab can be used without scripts', async ({ browser }) => {
  const context = await browser.newContext({ javaScriptEnabled: false });
  const page = await context.newPage();
  await page.goto(HOME);
  await expect(page.locator('.skill-search')).toBeHidden();
  await expect(page.locator('[data-skill]').last()).toBeVisible();
  await page.locator('.explore summary').first().click();
  await expect(page.locator('.explore-body').first()).toBeVisible();
  await context.close();
});

test('project titles are never split in the middle of a word', async ({ page }) => {
  for (const path of pages.slice(1)) {
    await page.goto(path);
    for (const width of [320, 390, 768, 1440]) {
      await page.setViewportSize({ width, height: 800 });
      const lines = await page.locator('h1').evaluate((h) => h.getBoundingClientRect().height / parseFloat(getComputedStyle(h).lineHeight));
      expect(lines, `${path} at ${width}`).toBeLessThan(1.5);
    }
  }
});
