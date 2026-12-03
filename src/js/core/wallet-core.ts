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
  return re ? re.test(s) : validateWalletAddress(s);
}

export function isWeakPinValue(pin: unknown): boolean {
  const p = String(pin ?? '');
  return /^(\d)\1{5}$/.test(p) || '0123456789012345'.includes(p) || '9876543210987654'.includes(p);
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

export function qrSvg(seed: string): string {
  let s = 0;
  for (const ch of String(seed ?? '')) s = (s * 31 + ch.charCodeAt(0)) >>> 0;
  const r = () => (s = (s * 1664525 + 1013904223) >>> 0) / 4294967296;
  let o = '';
  const f = (x: number, y: number) => `<rect x="${x}" y="${y}" width="7" height="7" rx="1.5" fill="#221246"/><rect x="${x + 1}" y="${y + 1}" width="5" height="5" rx="1" fill="#fff"/><rect x="${x + 2}" y="${y + 2}" width="3" height="3" rx=".6" fill="#7c4dff"/>`;
  for (let y = 0; y < 29; y++) for (let x = 0; x < 29; x++) {
    if ((x < 8 && y < 8) || (x > 20 && y < 8) || (x < 8 && y > 20) || (x >= 9 && x <= 19 && y >= 9 && y <= 19)) continue;
    if (r() > 0.5) o += `<rect x="${x}" y="${y}" width="1" height="1" rx=".25" fill="${r() > 0.78 ? '#ff5ca8' : '#221246'}"/>`;
  }
  return o + f(0, 0) + f(22, 0) + f(0, 22);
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
