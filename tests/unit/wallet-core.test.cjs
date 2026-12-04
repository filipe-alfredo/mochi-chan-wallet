const test = require('node:test');
const assert = require('node:assert/strict');
const { fmtBRL, fmtQty, parseQtyBR, escapeHTML, validateWalletAddress, validateAddressForNetwork, isWeakPinValue, normalizeBip39Words, calcSendState, coinFromTuple, coinToTuple, coinsFromTuples, qrSvg } = require('../../src/js/core/wallet-core.cjs');

test('parseQtyBR parses pt-BR decimals', () => {
  assert.equal(parseQtyBR('0,0150'), 0.015);
  assert.equal(parseQtyBR('1.234,56'), 1234.56);
  assert.equal(parseQtyBR(''), 0);
  assert.equal(parseQtyBR(null), 0);
});

test('fmtBRL/fmtQty format pt-BR values', () => {
  assert.equal(fmtBRL(1234.5), '1.234,50');
  assert.equal(fmtQty(0.015), '0,015');
});

test('escapeHTML escapes dangerous characters', () => {
  assert.equal(escapeHTML('<b>"&\'</b>'), '&lt;b&gt;&quot;&amp;&#39;&lt;/b&gt;');
});

test('validateWalletAddress applies basic sanity checks', () => {
  assert.equal(validateWalletAddress('bc1qxy2kgdygjrsqtzq2n0yrf2493p83kkfjhx0wlh'), true);
  assert.equal(validateWalletAddress('short'), false);
  assert.equal(validateWalletAddress('has space inside address 1234567890'), false);
});

test('validateAddressForNetwork validates by network/symbol', () => {
  assert.equal(validateAddressForNetwork('bc1qxy2kgdygjrsqtzq2n0yrf2493p83kkfjhx0wlh', 'BTC'), true);
  assert.equal(validateAddressForNetwork('0x71C7656EC7ab88b098defB751B7401B5f6d8976F', 'ETH'), true);
  assert.equal(validateAddressForNetwork('0x71C7656EC7ab88b098defB751B7401B5f6d8976F', 'BTC'), false);
  assert.equal(validateAddressForNetwork('7xKXtg2CW87d97TXJSDpbD5jBkheTqA83TZRuJosgAsU', 'SOL'), true);
  assert.equal(validateAddressForNetwork('rPEPPER7kfTD9w2To4CQk6UCfuHM9c6GDY', 'XRP Ledger'), true);
  assert.equal(validateAddressForNetwork('0x71c7656EC7ab88b098defB751B7401B5f6d8976F', 'ETH'), false); // bad EIP-55 case
  assert.equal(validateAddressForNetwork('bc1qxy2kgdygjrsqtzq2n0yrf2493p83kkfjhx0wlh', 'BTC'), true); // bech32 checksum
  assert.equal(validateAddressForNetwork('bc1qxy2kgdygjrsqtzq2n0yrf2493p83kkfjhx0wlj', 'BTC'), false);
  assert.equal(validateAddressForNetwork('rPEPPER7kfTD9w2To4CQk6UCfuHM9c6GDY', 'XRP Ledger'), true);
  assert.equal(validateAddressForNetwork('rPEPPER7kfTD9w2To4CQk6UCfuHM9c6GDX', 'XRP Ledger'), false);
  assert.equal(validateAddressForNetwork('bitcoincash:qpm2qsznhks23z7629mms6s4cwef74vcwvy22gdx6a', 'BCH'), true);
  assert.equal(validateAddressForNetwork('bitcoincash:qpm2qsznhks23z7629mms6s4cwef74vcwvy22gdx6b', 'BCH'), false);
  assert.equal(validateAddressForNetwork('a'.repeat(30), 'rede-desconhecida'), false);
});

test('isWeakPinValue flags repeats and sequences', () => {
  assert.equal(isWeakPinValue('111111'), true);
  assert.equal(isWeakPinValue('123456'), true);
  assert.equal(isWeakPinValue('654321'), true);
  assert.equal(isWeakPinValue('121212'), true);
  assert.equal(isWeakPinValue('123123'), true);
  assert.equal(isWeakPinValue('147258'), false);
});

test('normalizeBip39Words normalizes separators and chars', () => {
  assert.deepEqual(normalizeBip39Words('  Alpha, beta;GAMMA\n'), ['alpha', 'beta', 'gamma']);
  assert.deepEqual(normalizeBip39Words('word1  word2'), ['word', 'word']);
});

test('calcSendState computes fee, total brl and short flag', () => {
  const coin = ['Bitcoin','BTC','#f7931a','₿',0.0421,521142.5,'+2,1','addr','Bitcoin',0.00012];
  const s = calcSendState({ qtyRaw: '0,0150', coin, spdMult: 1 });
  assert.equal(s.raw, 0.015);
  assert.equal(s.fee, 0.00012);
  assert.equal(s.sym, 'BTC');
  assert.equal(s.disp, 0.0421);
  assert.equal(s.short, false);
  assert.ok(Math.abs(s.brl - (0.015 * 521142.5)) < 1e-9);
});

test('coinFromTuple/coinToTuple round-trip and coinsFromTuples', () => {
  const tuple = ['Bitcoin','BTC','#f7931a','₿',0.0421,521142.5,'+2,1','addr','Bitcoin',0.00012];
  const coin = coinFromTuple(tuple);
  assert.equal(coin.name, 'Bitcoin');
  assert.equal(coin.symbol, 'BTC');
  assert.equal(coin.balance, 0.0421);
  assert.deepEqual(coinToTuple(coin), tuple);
  assert.equal(coinsFromTuples([tuple]).length, 1);
  assert.equal(coinsFromTuples([tuple])[0].network, 'Bitcoin');
});

test('calcSendState accepts canonical Coin object', () => {
  const coin = { name:'Bitcoin', symbol:'BTC', color:'#f7931a', icon:'₿', balance:0.0421, priceBRL:521142.5, change:'+2,1', address:'addr', network:'Bitcoin', fee:0.00012 };
  const s = calcSendState({ qtyRaw: '0,0150', coin, spdMult: 1 });
  assert.equal(s.raw, 0.015);
  assert.equal(s.fee, 0.00012);
  assert.equal(s.sym, 'BTC');
  assert.equal(s.short, false);
});

test('qrSvg is deterministic and contains finder markers', () => {
  const a = qrSvg('bc1qxy2kgdygjrsqtzq2n0yrf2493p83kkfjhx0wlh');
  const b = qrSvg('bc1qxy2kgdygjrsqtzq2n0yrf2493p83kkfjhx0wlh');
  assert.equal(a, b);
  assert.ok(a.includes('<rect'));
  assert.ok(a.includes('fill="#fff"')); // quiet zone
  assert.ok(a.includes('fill="#221246"')); // real QR modules
});


test('parseQtyBR handles invalid and edge inputs', () => {
  assert.equal(parseQtyBR('abc'), 0);
  assert.equal(parseQtyBR(undefined), 0);
  assert.equal(parseQtyBR(' 1,5 '), 1.5);
  assert.equal(parseQtyBR('-0,5'), -0.5);
});

test('fmtBRL/fmtQty handle nullish and numeric edges', () => {
  assert.equal(fmtBRL(null), '0,00');
  assert.equal(fmtBRL(undefined), '0,00');
  assert.equal(fmtQty(0), '0');
  assert.equal(fmtQty(1234.56789), '1.234,5679');
});

test('validateAddressForNetwork rejects invalid and cross-network addresses', () => {
  assert.equal(validateAddressForNetwork('', 'BTC'), false);
  assert.equal(validateAddressForNetwork('   ', 'ETH'), false);
  assert.equal(validateAddressForNetwork('bc1qxy2kgdygjrsqtzq2n0yrf2493p83kkfjhx0wlh', 'ETH'), false);
  assert.equal(validateAddressForNetwork('not-an-address', 'SOL'), false);
  assert.equal(validateAddressForNetwork('DH5yaieqoZN36fDVciNyRueRGvGLR3mr7L', 'DOGE'), true);
});

test('calcSendState detects insufficient balance and applies speed multiplier', () => {
  const coin = { name:'Bitcoin', symbol:'BTC', color:'#f7931a', icon:'₿', balance:0.01, priceBRL:500000, change:'+1', address:'addr', network:'Bitcoin', fee:0.001 };
  const s = calcSendState({ qtyRaw: '0,01', coin, spdMult: 2 });
  assert.equal(s.short, true);
  assert.equal(s.fee, 0.002);
  assert.equal(s.baseFeeBRL, 500);
});

test('qrSvg returns different output for different seeds', () => {
  const a = qrSvg('seed-a');
  const b = qrSvg('seed-b');
  assert.notEqual(a, b);
  assert.ok(a.startsWith('<rect'));
});
