import { describe, it, expect, beforeAll, afterEach, vi } from 'vitest';
import { webcrypto } from 'node:crypto';
import { clearVault, hasVault, saveVault, unlockVault, VAULT_ITERATIONS, type VaultPayload } from '../../src/js/core/vault';

const payload: VaultPayload = { alias: 'Cofre de teste', createdAt: 1700000000000, stealthDefault: true };

beforeAll(() => {
  Object.defineProperty(globalThis, 'crypto', { value: webcrypto, configurable: true });
});
afterEach(() => { clearVault(); vi.restoreAllMocks(); });

describe('encrypted local vault', () => {
  it('uses at least the OWASP PBKDF2-HMAC-SHA256 work factor', () => {
    expect(VAULT_ITERATIONS).toBeGreaterThanOrEqual(600_000);
  });

  it('stores and unlocks with the correct PIN', async () => {
    await saveVault('147258', payload);
    expect(hasVault()).toBe(true);
    await expect(unlockVault('147258')).resolves.toEqual(payload);
  });

  it('rejects a wrong PIN', async () => {
    await saveVault('147258', payload);
    await expect(unlockVault('111111')).rejects.toThrow();
  });

  it('does not persist plaintext payload fields', async () => {
    await saveVault('147258', payload);
    const stored = localStorage.getItem('mochi-chan-vault-v1') ?? '';
    expect(stored).not.toContain(payload.alias);
    expect(stored).not.toContain(String(payload.createdAt));
  });

  it('clears the vault', async () => {
    await saveVault('147258', payload);
    clearVault();
    expect(hasVault()).toBe(false);
    await expect(unlockVault('147258')).rejects.toThrow(/Nenhum cofre/);
  });
});
