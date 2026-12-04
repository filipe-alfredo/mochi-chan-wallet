import { keccak_256 } from '@noble/hashes/sha3.js';
import { sha256 } from '@noble/hashes/sha2.js';
import { bech32, bech32m } from '@scure/base';
// @ts-expect-error no bundled types
import cashaddr from 'cashaddrjs';

const B58 = '123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz';
const B58XRP = 'rpshnaf39wBUDNEGHJKLM4PQRST7VWXYZ2bcdeCg65jkm8oFqi1tuvAxyz';

function bytesToHex(bytes: Uint8Array): string {
  let out = '';
  for (const b of bytes) out += b.toString(16).padStart(2, '0');
  return out;
}

function hexToBytes(hex: string): Uint8Array {
  const out = new Uint8Array(hex.length / 2);
  for (let i = 0; i < out.length; i++) out[i] = parseInt(hex.slice(i * 2, i * 2 + 2), 16);
  return out;
}

function base58Decode(s: string, alphabet: string = B58): Uint8Array {
  let n = 0n;
  for (const ch of s) {
    const i = alphabet.indexOf(ch);
    if (i < 0) throw new Error('base58 inválido');
    n = n * 58n + BigInt(i);
  }
  let hex = n.toString(16);
  if (hex.length % 2) hex = '0' + hex;
  const zero = alphabet[0];
  let zeros = 0; while (zeros < s.length && s[zeros] === zero) zeros++;
  const body = hexToBytes(hex);
  const out = new Uint8Array(zeros + body.length);
  out.set(body, zeros);
  return out;
}

function equalBytes(a: Uint8Array, b: Uint8Array): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a[i] ^ b[i];
  return diff === 0;
}

/** Base58Check (Bitcoin-family legacy addresses): double-SHA256 checksum. */
export function validBase58Check(address: string): boolean {
  try {
    const raw = base58Decode(address);
    if (raw.length < 5) return false;
    const payload = raw.slice(0, -4);
    const checksum = raw.slice(-4);
    const expected = sha256(sha256(payload)).slice(0, 4);
    return equalBytes(checksum, expected);
  } catch { return false; }
}

/** Bech32 / Bech32m checksum for SegWit (bc1/ltc1). */
export function validBech32(address: string, hrp: string): boolean {
  const s = address.toLowerCase();
  try { return bech32.decode(s, 90).prefix === hrp; } catch { /* try bech32m */ }
  try { return bech32m.decode(s, 90).prefix === hrp; } catch { return false; }
}

/** Bitcoin Cash cashaddr checksum. */
export function validCashAddr(address: string): boolean {
  try { cashaddr.decode(address); return true; } catch { return false; }
}

/** XRP classic address checksum (Ripple base58 + double-SHA256, version 0x00 + 20-byte hash + 4-byte checksum). */
export function validXrpAddress(address: string): boolean {
  try {
    const raw = base58Decode(address, B58XRP);
    if (raw.length !== 25) return false;
    const expected = sha256(sha256(raw.slice(0, 21))).slice(0, 4);
    return equalBytes(raw.slice(21, 25), expected);
  } catch { return false; }
}

/** Solana address format: base58 of a 32-byte public key. Solana has no checksum; format only. */
export function validSolAddressFormat(address: string): boolean {
  try { return base58Decode(address).length === 32; } catch { return false; }
}

/** EIP-55 mixed-case checksum. All-lowercase/all-uppercase addresses are accepted as non-checksummed. */
export function validEip55(address: string): boolean {
  const body = address.slice(2);
  if (!/^[0-9a-fA-F]{40}$/.test(body)) return false;
  const hasLower = /[a-f]/.test(body);
  const hasUpper = /[A-F]/.test(body);
  if (!hasLower || !hasUpper) return true; // non-checksummed form
  const hash = bytesToHex(keccak_256(new TextEncoder().encode(body.toLowerCase())));
  for (let i = 0; i < body.length; i++) {
    const ch = body[i];
    if (!/[a-fA-F]/.test(ch)) continue;
    const shouldUpper = parseInt(hash[i], 16) >= 8;
    if ((ch === ch.toUpperCase()) !== shouldUpper) return false;
  }
  return true;
}
