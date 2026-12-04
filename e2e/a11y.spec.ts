import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { enterWallet } from './helpers';

const TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'];

for (const [name, width, height] of [['desktop', 1280, 800], ['mobile', 390, 844]] as const) {
  test(`${name} wallet home has no serious/critical accessibility violations`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    await enterWallet(page);
    await page.evaluate(() => document.fonts.ready);
    const results = await new AxeBuilder({ page }).withTags([...TAGS]).analyze();
    const blocking = results.violations.filter((v) => v.impact === 'serious' || v.impact === 'critical');
    if (blocking.length) {
      console.log(JSON.stringify(blocking.map((v) => ({ id: v.id, nodes: v.nodes.map((n) => ({ target: n.target, data: n.any?.[0]?.data, summary: n.failureSummary?.slice(0, 160) })) })), null, 2));
    }
    expect(blocking).toEqual([]);
  });
}
