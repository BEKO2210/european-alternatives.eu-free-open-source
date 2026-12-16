import { expect, test } from '@playwright/test';

test('recent entries load their bundled project logos on detail pages', async ({ page }) => {
  for (const slug of ['ordo', 'knovum', 'solooffice']) {
    await page.goto(`tool/${slug}/`, { waitUntil: 'domcontentloaded' });
    const image = page.locator('img[data-tool-logo]').first();
    await expect(image).toHaveAttribute('src', new RegExp(`/logos/${slug}\\.png$`));
    await expect.poll(() => image.evaluate((img: HTMLImageElement) => img.naturalWidth)).toBeGreaterThan(0);
  }
});

test('listing cards and rows both use the same local logo', async ({ request }) => {
  const response = await request.get('tools/');
  expect(response.ok()).toBe(true);
  const html = await response.text();
  expect(html.match(/<img[^>]+src="[^"]+\/logos\/solooffice\.png"[^>]+data-tool-logo/g)?.length).toBeGreaterThanOrEqual(2);
});

test('missing or broken project logos still have a visible placeholder', async ({ page }) => {
  await page.route('**/logos/solooffice.png', (route) => route.abort());
  await page.goto('tool/solooffice/', { waitUntil: 'domcontentloaded' });
  await expect(page.locator('[data-tool-logo-fallback]').first()).toBeVisible();
  await expect(page.locator('img[data-tool-logo]').first()).toBeHidden();

  await page.goto('tool/uniquechat/', { waitUntil: 'domcontentloaded' });
  const placeholder = page.locator('[data-tool-logo-fallback]').first();
  await expect(placeholder).toBeVisible();
  await expect(placeholder).toHaveText('💬');
});
