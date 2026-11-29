import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

// One page of every template, in both languages.
const pages = [
  '',
  'en/',
  'tools/',
  'kategorien/',
  'kategorie/browser/',
  'tool/nextcloud/',
  'vergleich/',
  'selbst-hosten/',
  'lizenzuebersicht/',
  'mitmachen/',
  'ueber-uns/',
  'en/tools/',
  'en/tool/nextcloud/',
  'en/comparison/',
];

for (const theme of ['dark', 'light'] as const) {
  for (const path of pages) {
    test(`a11y ${theme}: /${path}`, async ({ page }) => {
      await page.addInitScript((value) => localStorage.setItem('theme', value), theme);
      await page.goto(path);
      const results = await new AxeBuilder({ page })
        .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
        .analyze();
      const summary = results.violations.map((violation) => ({
        rule: violation.id,
        impact: violation.impact,
        count: violation.nodes.length,
        sample: violation.nodes.slice(0, 3).map((node) => node.target.join(' ')),
      }));
      expect(summary).toEqual([]);
    });
  }
}
