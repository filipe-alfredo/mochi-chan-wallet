import QRCode from 'qrcode';
import { validBase58Check, validBech32, validCashAddr, validEip55, validSolAddressFormat, validXrpAddress } from './address-checksum';

/** Legacy tuple shape kept for backward compatibility with classic-script app. */
export type CoinTuple = [name: string, symbol: string, color: string, icon: string, balance: number, priceBRL: number, change: string, address: string, network: string, fee: number];

export interface Coin {
  name: string;
  symbol: string;
  color: string;
  icon: string;
  balance: number;
  priceBRL: number;
  change: string;
  address: string;
  network: string;
  fee: number;
}

export interface Activity {
  coinSymbol: string;
  title: string;
  value: string;
  when: string;
  status: string;
}

export interface SendState {
  raw: number;
  fee: number;
  baseFeeBRL: number;
  brl: number;
  short: boolean;
  disp: number;
  sym: string;
}

export function fmtBRL(v: number | string | null | undefined): string {
  return Number(v || 0).toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

export function fmtQty(v: number | string | null | undefined): string {
  return Number(v || 0).toLocaleString('pt-BR', { maximumFractionDigits: 4 });
}

export function parseQtyBR(v: unknown): number {
  const n = parseFloat(String(v ?? '').replace(/\./g, '').replace(',', '.'));
  return Number.isFinite(n) ? n : 0;
}

export function escapeHTML(v: unknown): string {
  return String(v ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c] as string));
}

export function validateWalletAddress(ad: unknown): boolean {
  const s = String(ad ?? '').trim();
  return s.length >= 26 && !/\s/.test(s);
}

export function validateAddressForNetwork(ad: unknown, networkOrSymbol: unknown): boolean {
  const s = String(ad ?? '').trim();
  if (!s || /\s/.test(s)) return false;
  const k = String(networkOrSymbol ?? '').toLowerCase();
  const rules: Record<string, RegExp> = {
    btc: /^(bc1[ac-hj-np-z02-9]{11,71}|[13][a-km-zA-HJ-NP-Z1-9]{25,34})$/,
    bitcoin: /^(bc1[ac-hj-np-z02-9]{11,71}|[13][a-km-zA-HJ-NP-Z1-9]{25,34})$/,
    bch: /^(bitcoincash:[a-z0-9]{20,}|[13][a-km-zA-HJ-NP-Z1-9]{25,34})$/,
    'bitcoin cash': /^(bitcoincash:[a-z0-9]{20,}|[13][a-km-zA-HJ-NP-Z1-9]{25,34})$/,
    eth: /^0x[a-fA-F0-9]{40}$/,
    ethereum: /^0x[a-fA-F0-9]{40}$/,
    polygon: /^0x[a-fA-F0-9]{40}$/,
    arbitrum: /^0x[a-fA-F0-9]{40}$/,
    optimism: /^0x[a-fA-F0-9]{40}$/,
    avalanche: /^0x[a-fA-F0-9]{40}$/,
    sol: /^[1-9A-HJ-NP-Za-km-z]{32,44}$/,
    solana: /^[1-9A-HJ-NP-Za-km-z]{32,44}$/,
    xrp: /^r[1-9A-HJ-NP-Za-km-z]{24,34}$/,
    'xrp ledger': /^r[1-9A-HJ-NP-Za-km-z]{24,34}$/,
    ltc: /^(ltc1[ac-hj-np-z02-9]{11,71}|[LM3][a-km-zA-HJ-NP-Z1-9]{25,34})$/,
    litecoin: /^(ltc1[ac-hj-np-z02-9]{11,71}|[LM3][a-km-zA-HJ-NP-Z1-9]{25,34})$/,
    doge: /^[DA9][a-km-zA-HJ-NP-Z1-9]{25,39}$/,
    dogecoin: /^[DA9][a-km-zA-HJ-NP-Z1-9]{25,39}$/,
  };
  const re = rules[k];
  if (!re || !re.test(s)) return false; // unknown network is rejected, not accepted via generic fallback

  const evm = ['eth', 'ethereum', 'polygon', 'arbitrum', 'optimism', 'avalanche'];
  if (evm.includes(k)) return validEip55(s);

  const lower = s.toLowerCase();

  if (k === 'btc' || k === 'bitcoin') {
    return /^bc1/i.test(s) ? validBech32(s, 'bc') : validBase58Check(s);
  }
  if (k === 'ltc' || k === 'litecoin') {
    return /^ltc1/i.test(s) ? validBech32(s, 'ltc') : validBase58Check(s);
  }
  if (k === 'bch' || k === 'bitcoin cash') {
    return lower.startsWith('bitcoincash:') ? validCashAddr(lower) : validBase58Check(s);
  }
  if (k === 'doge' || k === 'dogecoin') return validBase58Check(s);
  if (k === 'xrp' || k === 'xrp ledger') return validXrpAddress(s);
  if (k === 'sol' || k === 'solana') return validSolAddressFormat(s); // Solana has no checksum; format+32-byte base58 only.

  return true;
}

export function isWeakPinValue(pin: unknown): boolean {
  const p = String(pin ?? '');
  if (!/^\d{6}$/.test(p)) return true;
  if (/^(\d)\1{5}$/.test(p)) return true; // 000000
  if ('0123456789012345'.includes(p) || '9876543210987654'.includes(p)) return true; // 123456, 654321...
  if (/^(\d{2})\1{2}$/.test(p)) return true; // 121212
  if (/^(\d{3})\1$/.test(p)) return true; // 123123
  return false;
}

export function normalizeBip39Words(input: unknown): string[] {
  return String(input ?? '').toLowerCase().split(/[\s,;]+/).map((x) => x.replace(/[^a-z]/g, '')).filter(Boolean);
}

export function coinFromTuple(t: CoinTuple): Coin {
  return { name: t[0], symbol: t[1], color: t[2], icon: t[3], balance: t[4], priceBRL: t[5], change: t[6], address: t[7], network: t[8], fee: t[9] };
}

export function coinToTuple(c: Coin): CoinTuple {
  return [c.name, c.symbol, c.color, c.icon, c.balance, c.priceBRL, c.change, c.address, c.network, c.fee];
}

export function coinsFromTuples(tuples: CoinTuple[]): Coin[] {
  return tuples.map(coinFromTuple);
}

function asCoin(coin: Coin | CoinTuple): Coin {
  return Array.isArray(coin) ? coinFromTuple(coin) : coin;
}

export interface QRMatrix { size: number; cells: Array<[number, number]> }

/** Real QR encoding via the maintained `qrcode` library (no custom QR algorithm). */
export function qrMatrix(seed: string): QRMatrix {
  const qr = QRCode.create(String(seed ?? ''), { errorCorrectionLevel: 'M' });
  const cells: Array<[number, number]> = [];
  for (let y = 0; y < qr.modules.size; y++) {
    for (let x = 0; x < qr.modules.size; x++) if (qr.modules.get(y, x)) cells.push([x, y]);
  }
  return { size: qr.modules.size, cells };
}

/** SVG fragment with a 2-module quiet zone. Consumers must use viewBox `0 0 size+4 size+4`. */
export function qrSvg(seed: string): string {
  const { size, cells } = qrMatrix(seed);
  let out = `<rect x="0" y="0" width="${size + 4}" height="${size + 4}" fill="#fff"/>`;
  for (const [x, y] of cells) out += `<rect x="${x + 2}" y="${y + 2}" width="1" height="1" fill="#221246"/>`;
  return out;
}

export function calcSendState({ qtyRaw, coin, spdMult }: { qtyRaw: unknown; coin: Coin | CoinTuple; spdMult: number }): SendState {
  const c = asCoin(coin);
  const raw = parseQtyBR(qtyRaw);
  const fee = c.fee * spdMult;
  const baseFeeBRL = c.fee * c.priceBRL;
  const brl = raw * c.priceBRL;
  const short = raw + fee > c.balance;
  return { raw, fee, baseFeeBRL, brl, short, disp: c.balance, sym: c.symbol };
}
