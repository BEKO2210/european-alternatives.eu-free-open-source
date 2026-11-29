import { expect, test } from '@playwright/test';

test.beforeEach(async ({ page }) => {
  page.on('pageerror', (error) => {
    throw error;
  });
});

test('home: finder lists alternatives and opens a tool', async ({ page }) => {
  await page.goto('');
  const input = page.getByRole('combobox');
  await input.fill('photoshop');
  const options = page.getByRole('option');
  await expect(options.first()).toBeVisible();
  await expect(input).toHaveAttribute('aria-expanded', 'true');
  await input.press('ArrowDown');
  await expect(options.first()).toHaveAttribute('aria-selected', 'true');
  await input.press('Enter');
  await expect(page).toHaveURL(/\/tool\/[^/]+\/$/);
});

test('home: Enter without a selection opens the filtered comparison', async ({ page }) => {
  await page.goto('');
  const input = page.getByRole('combobox');
  await input.fill('whatsapp');
  await expect(page.getByRole('option').first()).toBeVisible();
  await input.press('Enter');
  await expect(page).toHaveURL(/vergleich\/\?q=whatsapp$/);
  await expect(page.locator('.compare-row:visible')).not.toHaveCount(0);
  await expect(page.locator('#compare-search')).toHaveValue('whatsapp');
});

test('home: Escape closes the result list', async ({ page }) => {
  await page.goto('');
  const input = page.getByRole('combobox');
  await input.fill('slack');
  await expect(page.getByRole('option').first()).toBeVisible();
  await input.press('Escape');
  await expect(page.locator('#finder-panel')).toBeHidden();
});

test('home: no horizontal overflow, sections present', async ({ page }) => {
  await page.goto('');
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  expect(overflow).toBeLessThanOrEqual(0);
  await expect(page.locator('#home-pool .home-pool-item:visible')).toHaveCount(6);
  await expect(page.locator('.home-index a')).toHaveCount(40);
});

test('home: shuffle keeps six tools visible', async ({ page }) => {
  await page.goto('');
  await page.locator('#home-shuffle').click();
  await expect(page.locator('#home-pool .home-pool-item:visible')).toHaveCount(6);
});

test('header: theme toggle switches and persists', async ({ page, isMobile }) => {
  await page.goto('');
  if (isMobile) await page.locator('#mobile-menu-btn').click();
  await page.locator('.theme-toggle:visible').click();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
  await page.reload();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
});

test('header: mobile menu opens, closes on Escape', async ({ page, isMobile }) => {
  test.skip(!isMobile, 'menu exists on small screens only');
  await page.goto('');
  const button = page.locator('#mobile-menu-btn');
  await button.click();
  await expect(button).toHaveAttribute('aria-expanded', 'true');
  await expect(page.locator('#mobile-menu')).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(page.locator('#mobile-menu')).toBeHidden();
  await expect(button).toHaveAttribute('aria-expanded', 'false');
});

test('header: search dialog opens with the shortcut', async ({ page, isMobile }) => {
  test.skip(isMobile, 'keyboard shortcut is a desktop feature');
  await page.goto('tools/');
  await page.keyboard.press('Control+k');
  await expect(page.locator('#search-modal')).toBeVisible();
  await expect(page.locator('#search-input')).toBeFocused();
});

test('language: switching keeps the page', async ({ page, isMobile }) => {
  await page.goto('vergleich/');
  if (isMobile) {
    await page.locator('#mobile-menu-btn').click();
    await page.getByRole('link', { name: 'English' }).click();
  } else {
    await page.locator('.lang-toggle').click();
  }
  await expect(page).toHaveURL(/\/en\/comparison\/$/);
  await expect(page.locator('html')).toHaveAttribute('lang', 'en');
});

test('tools: every catalogue page answers', async ({ request }) => {
  for (const path of ['tools/', 'kategorien/', 'vergleich/', 'selbst-hosten/', 'rss.xml', 'replace-index.json', 'en/']) {
    const response = await request.get(path);
    expect(response.status(), path).toBe(200);
  }
});
