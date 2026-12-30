import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';

const HOME = '/Portfolio/';
const demos = ['ocr-center', 'chat-hand', 'deeptraffic', 'eims'];
const go = (page: Page, demo: string, step: number) => page.locator(`#lab-${demo} [data-go="${step}"]`).click();

for (const demo of demos) {
  test(`${demo}: every step is accessible and fits`, async ({ page }) => {
    test.slow();
    await page.goto(`${HOME}#lab-${demo}`);
    await expect(page.locator(`#lab-${demo}`)).toBeVisible();
    for (let step = 0; step < 4; step++) {
      await go(page, demo, step);
      await expect(page.locator(`#lab-${demo} [data-step]:visible`)).toHaveCount(1);
      for (const width of [320, 390, 768, 1440]) {
        await page.setViewportSize({ width, height: 800 });
        expect(await page.evaluate(() => document.documentElement.scrollWidth), `step ${step} at ${width}`).toBeLessThanOrEqual(width);
      }
      const { violations } = await new AxeBuilder({ page }).include('#proof-lab').analyze();
      expect(violations.map((v) => `step ${step}: ${v.id}: ${v.nodes.map((n) => n.target).join(' | ')}`)).toEqual([]);
    }
  });
}

test('the lab works with a keyboard alone', async ({ page }) => {
  await page.goto(HOME);
  const tab = (name: string) => page.getByRole('tab', { name });
  await tab('OCR_Center').focus();
  await page.keyboard.press('ArrowRight');
  await expect(tab('EIMS')).toBeFocused();
  await expect(tab('EIMS')).toHaveAttribute('aria-selected', 'true');
  await page.keyboard.press('ArrowLeft');
  await page.keyboard.press('ArrowLeft');
  await expect(tab('Chat_HAND')).toBeFocused();
  await expect(page.getByRole('tabpanel')).toHaveCount(1);
  const next = page.locator('#lab-chat-hand [data-next]');
  await next.focus();
  await page.keyboard.press('Enter');
  await expect(page.locator('#lab-chat-hand [data-status]')).toHaveText('Step 2 of 4: Route');
  await expect(next).toBeFocused();
});

test('OCR_Center: every line matches the page, and a correction leaves the reading alone', async ({ page }) => {
  await page.goto(HOME);
  await go(page, 'ocr-center', 1);
  await expect(page.locator('#ocr-verdict')).toHaveText('12 of 12 lines match the page. You chose 4 to check by hand.');
  await page.locator('#ocr-cut').fill('97');
  await expect(page.locator('#ocr-verdict')).toContainText('You chose 12');
  const before = await page.locator('#ocr-machine').textContent();
  await go(page, 'ocr-center', 2);
  await expect(page.locator('.fix.ok')).toHaveCount(12);
  await page.locator('#fix-4').fill('Something else');
  await expect(page.locator('.fix:not(.ok)')).toHaveCount(1);
  await go(page, 'ocr-center', 3);
  await expect(page.locator('#ocr-kept')).toContainText('1 line changed');
  expect(await page.locator('#ocr-machine').textContent()).toBe(before);
  await expect(page.locator('#ocr-human')).toContainText('Something else');
  await go(page, 'ocr-center', 2);
  await page.locator('#ocr-fill').click();
  await go(page, 'ocr-center', 3);
  await expect(page.locator('#ocr-human')).toHaveText('No corrections. The machine reading stands.');
});

test('Chat_HAND: rules, approval and audit log refuse what they should', async ({ page }) => {
  await page.goto(`${HOME}#lab-chat-hand`);
  await page.locator('input[value="secret"]').check();
  await go(page, 'chat-hand', 1);
  await expect(page.locator('#chat-route')).toContainText('Refused');
  await go(page, 'chat-hand', 2);
  await expect(page.locator('#chat-buttons')).toBeHidden();
  await go(page, 'chat-hand', 0);
  await page.locator('input[value="read"]').check();
  await go(page, 'chat-hand', 2);
  await page.locator('[data-answer="approve"]').click();
  await expect(page.locator('#chat-answer')).toContainText('runs once');
  await page.locator('[data-answer="swap"]').click();
  await expect(page.locator('#chat-answer')).toContainText('does not count');
  await go(page, 'chat-hand', 3);
  await expect(page.locator('#chat-chain')).toContainText('All 4 records match');
  await page.locator('#chat-tamper').click();
  await expect(page.locator('#chat-chain')).toContainText('no longer matches');
});

test('DeepTraffic: the score follows the recorded data', async ({ page }) => {
  await page.goto(`${HOME}#lab-deeptraffic`);
  await go(page, 'deeptraffic', 3);
  await expect(page.locator('#dt-eval')).toContainText('20 of 24 hours');
  await page.getByLabel('The day after Christmas').check();
  await expect(page.locator('#dt-eval')).toContainText('18 of 24 hours');
  await go(page, 'deeptraffic', 0);
  await page.locator('#dt-guess').fill('1000');
  await go(page, 'deeptraffic', 2);
  await expect(page.locator('#dt-actual')).toContainText('You were off by');
});

test('EIMS: a repeat is skipped and only a new event is stored', async ({ page }) => {
  await page.goto(`${HOME}#lab-eims`);
  const counts = page.locator('#eims-counts dd');
  await go(page, 'eims', 1);
  await expect(counts).toHaveText(['18', '18', '10', '0']);
  await go(page, 'eims', 2);
  await expect(counts).toHaveText(['18', '0', '0', '18']);
  await page.locator('input[value="one"]').check();
  await expect(counts).toHaveText(['19', '1', '1', '18']);
  await page.locator('input[value="edited"]').check();
  await expect(counts).toHaveText(['18', '0', '0', '18']);
});

test('the page check reports what it measured', async ({ page }) => {
  await page.goto(HOME);
  await page.locator('#check-page').click();
  await expect(page.locator('#check-results li')).toHaveCount(4);
  await expect(page.locator('#hero')).toHaveAttribute('data-checked', '');
});

test('the main actions are visible without scrolling', async ({ page }) => {
  for (const [width, height] of [[390, 844], [768, 1024], [1366, 768], [1440, 900]]) {
    await page.setViewportSize({ width, height });
    await page.goto(HOME);
    await expect(page.getByRole('link', { name: 'See the projects' })).toBeInViewport({ ratio: 1 });
    await expect(page.locator('.portrait')).toBeInViewport({ ratio: 0.7 });
  }
});

test('the lab can be read without scripts', async ({ browser }) => {
  const context = await browser.newContext({ javaScriptEnabled: false });
  const page = await context.newPage();
  await page.goto(HOME);
  for (const demo of demos) await expect(page.locator(`#lab-${demo} [data-step]`).last()).toBeVisible();
  await expect(page.getByRole('tablist')).toBeHidden();
  await context.close();
});

test('the live numbers stay inline, because Safari lifts them off the line otherwise', async ({ page }) => {
  await page.goto(HOME);
  const displays = await page.locator('.field output').evaluateAll((all) => all.map((o) => getComputedStyle(o).display));
  expect(displays).toEqual(['inline', 'inline', 'inline']);
});

test('projects come in the same order everywhere, and the featured ones come first', async ({ page }) => {
  const all = ['OCR_Center', 'EIMS', 'DeepTraffic', 'Chat_HAND', 'Bitlocker_Check'];
  await page.goto(`${HOME}projects/`);
  expect(await page.locator('[class*="card-"] h2').allTextContents()).toEqual(all.slice(0, 3));
  expect(await page.locator('.more h3').allTextContents()).toEqual(all.slice(3));
  expect(await page.locator('.ledger tbody th').allTextContents()).toEqual(all);
  await page.goto(HOME);
  expect(await page.locator('.feature h2').allTextContents()).toEqual(all.slice(0, 3));
  expect(await page.locator('.more h3').allTextContents()).toEqual(all.slice(3));
  expect(await page.getByRole('tab').allTextContents()).toEqual(all.slice(0, 4));
});
