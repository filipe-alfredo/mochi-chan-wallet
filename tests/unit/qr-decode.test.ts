import { describe, it, expect } from 'vitest';
import { BitMatrix, QRCodeReader } from '@zxing/library';
import { qrMatrix } from '../../src/js/core/wallet-core';

describe('QR independent decode', () => {
  it('ZXing can decode generated QR back to the exact address', () => {
    const addr = 'bc1qxy2kgdygjrsqtzq2n0yrf2493p83kkfjhx0wlh';
    const m = qrMatrix(addr);
    const bm = new BitMatrix(m.size);
    for (const [x, y] of m.cells) bm.set(x, y);
    const reader = new QRCodeReader() as unknown as { getDecoder(): { decodeBitMatrix(b: BitMatrix): { getText(): string } } };
    const text = reader.getDecoder().decodeBitMatrix(bm).getText();
    expect(text).toBe(addr);
  });
});
