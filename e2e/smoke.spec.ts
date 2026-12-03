import { test, expect } from '@playwright/test';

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
