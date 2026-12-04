import type { Page } from '@playwright/test';

export async function enterWallet(page: Page) {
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
