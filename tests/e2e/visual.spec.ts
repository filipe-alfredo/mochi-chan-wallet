import { test, expect } from '@playwright/test';
import { enterWallet } from './helpers';

const SHOT = { animations: 'disabled' as const, maxDiffPixelRatio: 0.02 };

async function settle(page: import('@playwright/test').Page) {
  await page.evaluate(() => document.fonts.ready);
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.waitForTimeout(2200); // toast fades after ~1.9s
}

test('mobile home snapshot', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await enterWallet(page);
  await settle(page);
  await expect(page.locator('#home')).toHaveScreenshot('mobile-home.png', SHOT);
});

test('desktop home snapshot', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await enterWallet(page);
  await settle(page);
  await expect(page.locator('#home')).toHaveScreenshot('desktop-home.png', SHOT);
});

test('desktop send snapshot', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await enterWallet(page);
  await page.locator('#home .q[data-go="send"]').click();
  await settle(page);
  await expect(page.locator('#send')).toHaveScreenshot('desktop-send.png', SHOT);
});
