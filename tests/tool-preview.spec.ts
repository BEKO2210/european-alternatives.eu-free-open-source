import { expect, test } from '@playwright/test';

const svg = (width: number, height: number) =>
  `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}"/>`;

test('preview replaces the mShots placeholder without a page reload', async ({ page }) => {
  // Outside of tests, browsers answer a repeated image URL from memory. Request
  // interception bypasses that, so the mock keeps one answer per URL instead.
  const urls: string[] = [];
  await page.route('https://s.wordpress.com/mshots/**', (route) => {
    const url = route.request().url();
    if (!urls.includes(url)) urls.push(url);
    return route.fulfill({
      contentType: 'image/svg+xml',
      body: urls.indexOf(url) === 0 ? svg(400, 300) : svg(1280, 800),
    });
  });

  await page.goto('tool/briar/', { waitUntil: 'domcontentloaded' });
  const preview = page.locator('.tool-preview-img');
  await preview.scrollIntoViewIfNeeded();
  await expect
    .poll(() => preview.evaluate((img: HTMLImageElement) => img.naturalWidth), { timeout: 10_000 })
    .toBe(1280);
  await expect(page.locator('.tool-preview-shimmer')).toBeHidden();
  expect(urls).toHaveLength(2);
});
