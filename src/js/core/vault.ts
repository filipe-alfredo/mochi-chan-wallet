/**
 * Demo-grade encrypted local vault.
 *
 * Uses WebCrypto PBKDF2 (SHA-256, 310k iterations) + AES-GCM 256-bit.
 * Only non-sensitive demo state is stored. Real seed/private keys are NEVER
 * persisted here by design. This is not a substitute for a hardware-backed
 * keystore or an audited custody product.
 */

const STORAGE_KEY = 'mochi-chan-vault-v1';
/** OWASP Password Storage Cheat Sheet (accessed 2026-12-04): PBKDF2-HMAC-SHA256 >= 600,000. */
export const VAULT_ITERATIONS = 600_000;

export type VaultPayload = {
  alias: string;
  createdAt: number;
  stealthDefault: boolean;
};

type Envelope = { v: 1; salt: string; iv: string; data: string };

function toB64(bytes: Uint8Array): string {
  let s = '';
  for (const b of bytes) s += String.fromCharCode(b);
  return btoa(s);
}

function fromB64(value: string): Uint8Array {
  const s = atob(value);
  const out = new Uint8Array(s.length);
  for (let i = 0; i < s.length; i++) out[i] = s.charCodeAt(i);
  return out;
}

function subtle(): SubtleCrypto {
  if (!globalThis.crypto?.subtle) throw new Error('WebCrypto indisponível neste contexto');
  return globalThis.crypto.subtle;
}

async function deriveKey(pin: string, salt: Uint8Array): Promise<CryptoKey> {
  const api = subtle();
  const material = await api.importKey('raw', new TextEncoder().encode(pin), 'PBKDF2', false, ['deriveKey']);
  return api.deriveKey(
    { name: 'PBKDF2', salt: salt as BufferSource, iterations: VAULT_ITERATIONS, hash: 'SHA-256' },
    material,
    { name: 'AES-GCM', length: 256 },
    false,
    ['encrypt', 'decrypt'],
  );
}

export function hasVault(): boolean {
  try { return !!localStorage.getItem(STORAGE_KEY); } catch { return false; }
}

export async function saveVault(pin: string, payload: VaultPayload): Promise<void> {
  const salt = globalThis.crypto.getRandomValues(new Uint8Array(16));
  const iv = globalThis.crypto.getRandomValues(new Uint8Array(12));
  const key = await deriveKey(pin, salt);
  const encoded = new TextEncoder().encode(JSON.stringify(payload));
  const cipher = await subtle().encrypt({ name: 'AES-GCM', iv: iv as BufferSource }, key, encoded);
  const envelope: Envelope = { v: 1, salt: toB64(salt), iv: toB64(iv), data: toB64(new Uint8Array(cipher)) };
  localStorage.setItem(STORAGE_KEY, JSON.stringify(envelope));
}

export async function unlockVault(pin: string): Promise<VaultPayload> {
  const raw = localStorage.getItem(STORAGE_KEY);
  if (!raw) throw new Error('Nenhum cofre local encontrado');
  const env = JSON.parse(raw) as Envelope;
  if (env.v !== 1) throw new Error('Versão de cofre incompatível');
  const salt = fromB64(env.salt);
  const iv = fromB64(env.iv);
  const key = await deriveKey(pin, salt);
  const plain = await subtle().decrypt({ name: 'AES-GCM', iv: iv as BufferSource }, key, fromB64(env.data) as BufferSource);
  return JSON.parse(new TextDecoder().decode(plain)) as VaultPayload;
}

export function clearVault(): void {
  try { localStorage.removeItem(STORAGE_KEY); } catch { /* storage indisponível */ }
}
