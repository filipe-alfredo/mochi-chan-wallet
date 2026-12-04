import { test, expect, type Page } from '@playwright/test';

async function enterWallet(page: Page) {
  await page.goto('/');
  await page.getByRole('button', { name: /Criar cofre novo/i }).click();
  await page.getByRole('button', { name: /Entendi, vamos lá/i }).click();
  await page.getByRole('button', { name: /Não consegue segurar\? Gerar agora/i }).click();
  await page.getByRole('button', { name: /Toque para revelar/i }).click();
  const words: string[] = [];
  for (let p = 0; p < 4; p++) {
    const items = page.locator('#wGrid .wd');
    const count = await items.count();
    for (let i = 0; i < count; i++) {
      const parts = (await items.nth(i).innerText()).split(/\s+/).filter(Boolean);
      words.push(parts[parts.length - 1]);
    }
    await page.getByRole('button', { name: /Próximas 6|Já anotei tudo/i }).click();
  }
  for (let q = 0; q < 3; q++) {
    const text = await page.locator('.q-t').innerText();
    const m = text.match(/nº\s*(\d+)/);
    const answer = words[parseInt(m?.[1] ?? '0', 10) - 1];
    if (answer) await page.getByRole('button', { name: new RegExp(`^${answer}$`, 'i') }).click();
    await page.waitForTimeout(800);
  }
  for (const d of ['1', '4', '7', '2', '5', '8']) await page.locator('#pad button', { hasText: new RegExp(`^${d}$`) }).click();
  await page.waitForTimeout(300);
  for (const d of ['1', '4', '7', '2', '5', '8']) await page.locator('#pad button', { hasText: new RegExp(`^${d}$`) }).click();
  await page.waitForTimeout(300);
  await page.getByRole('button', { name: /Abrir meu cofre/i }).click();
}

test('app loads and shows onboarding', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('button', { name: /Criar cofre novo/i })).toBeVisible();
  await expect(page.getByRole('button', { name: /Já tenho um cofre/i })).toBeVisible();
});

test('send screen validates invalid address', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: /Criar cofre novo/i }).click();
  await page.getByRole('button', { name: /Entendi, vamos lá/i }).click();
  await page.getByRole('button', { name: /Não consegue segurar\? Gerar agora/i }).click();
  await page.getByRole('button', { name: /Toque para revelar/i }).click();
  const words: string[] = [];
  for (let p = 0; p < 4; p++) {
    const items = page.locator('#wGrid .wd');
    const count = await items.count();
    for (let i = 0; i < count; i++) {
      const txt = await items.nth(i).innerText();
      const parts = txt.split(/\s+/).filter(Boolean);
      words.push(parts[parts.length - 1]);
    }
    await page.getByRole('button', { name: /Próximas 6|Já anotei tudo/i }).click();
  }
  for (let q = 0; q < 3; q++) {
    const qText = await page.locator('.q-t').innerText();
    const m = qText.match(/nº\s*(\d+)/);
    const idx = m ? parseInt(m[1], 10) - 1 : -1;
    const answer = words[idx];
    if (answer) await page.getByRole('button', { name: new RegExp(`^${answer}$`, 'i') }).click();
    await page.waitForTimeout(800);
  }
  for (const d of ['1','4','7','2','5','8']) await page.locator('#pad button', { hasText: new RegExp(`^${d}$`) }).click();
  await page.waitForTimeout(300);
  for (const d of ['1','4','7','2','5','8']) await page.locator('#pad button', { hasText: new RegExp(`^${d}$`) }).click();
  await page.waitForTimeout(300);
  await page.getByRole('button', { name: /Abrir meu cofre/i }).click();
  await page.getByRole('button', { name: /Enviar/i }).first().click();
  await expect(page.getByRole('heading', { name: 'Enviar' })).toBeVisible();
  await page.locator('#dest').fill('bad-address');
  await expect(page.getByText(/Endereço inválido/i)).toBeVisible();
});

test('create flow rejects weak PIN', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: /Criar cofre novo/i }).click();
  await page.getByRole('button', { name: /Entendi, vamos lá/i }).click();
  await page.getByRole('button', { name: /Não consegue segurar\? Gerar agora/i }).click();
  await page.getByRole('button', { name: /Toque para revelar/i }).click();
  const words: string[] = [];
  for (let p = 0; p < 4; p++) {
    const items = page.locator('#wGrid .wd');
    const count = await items.count();
    for (let i = 0; i < count; i++) {
      const txt = await items.nth(i).innerText();
      const parts = txt.split(/\s+/).filter(Boolean);
      words.push(parts[parts.length - 1]);
    }
    await page.getByRole('button', { name: /Próximas 6|Já anotei tudo/i }).click();
  }
  for (let q = 0; q < 3; q++) {
    const qText = await page.locator('.q-t').innerText();
    const m = qText.match(/nº\s*(\d+)/);
    const idx = m ? parseInt(m[1], 10) - 1 : -1;
    const answer = words[idx];
    if (answer) await page.getByRole('button', { name: new RegExp(`^${answer}$`, 'i') }).click();
    await page.waitForTimeout(800);
  }
  for (const d of ['1','1','1','1','1','1']) await page.locator('#pad button', { hasText: new RegExp(`^${d}$`) }).click();
  await expect(page.getByText(/PIN fraco demais/i)).toBeVisible();
});

test('responsive contract keeps mobile intact and reveals desktop panel', async ({ page }) => {
  await enterWallet(page);

  await page.setViewportSize({ width: 390, height: 844 });
  await expect(page.locator('.desk-rail')).toBeHidden();
  await expect(page.locator('.desk-brand')).toBeHidden();
  expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBeLessThanOrEqual(1);

  await page.setViewportSize({ width: 1280, height: 800 });
  await expect(page.locator('.desk-rail')).toBeVisible();
  await expect(page.locator('.desk-brand')).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBeLessThanOrEqual(1);
  const hero = await page.locator('#home .hero').boundingBox();
  expect(hero?.height ?? 0).toBeGreaterThan(180);
});
