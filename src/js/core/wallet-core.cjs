"use strict";
var WalletCore = (() => {
  var __defProp = Object.defineProperty;
  var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
  var __getOwnPropNames = Object.getOwnPropertyNames;
  var __hasOwnProp = Object.prototype.hasOwnProperty;
  var __export = (target, all) => {
    for (var name in all)
      __defProp(target, name, { get: all[name], enumerable: true });
  };
  var __copyProps = (to, from, except, desc) => {
    if (from && typeof from === "object" || typeof from === "function") {
      for (let key of __getOwnPropNames(from))
        if (!__hasOwnProp.call(to, key) && key !== except)
          __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
    }
    return to;
  };
  var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

  // src/js/core/wallet-core.ts
  var wallet_core_exports = {};
  __export(wallet_core_exports, {
    calcSendState: () => calcSendState,
    coinFromTuple: () => coinFromTuple,
    coinToTuple: () => coinToTuple,
    coinsFromTuples: () => coinsFromTuples,
    escapeHTML: () => escapeHTML,
    fmtBRL: () => fmtBRL,
    fmtQty: () => fmtQty,
    isWeakPinValue: () => isWeakPinValue,
    normalizeBip39Words: () => normalizeBip39Words,
    parseQtyBR: () => parseQtyBR,
    qrSvg: () => qrSvg,
    validateAddressForNetwork: () => validateAddressForNetwork,
    validateWalletAddress: () => validateWalletAddress
  });
  function fmtBRL(v) {
    return Number(v || 0).toLocaleString("pt-BR", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  }
  function fmtQty(v) {
    return Number(v || 0).toLocaleString("pt-BR", { maximumFractionDigits: 4 });
  }
  function parseQtyBR(v) {
    const n = parseFloat(String(v ?? "").replace(/\./g, "").replace(",", "."));
    return Number.isFinite(n) ? n : 0;
  }
  function escapeHTML(v) {
    return String(v ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
  }
  function validateWalletAddress(ad) {
    const s = String(ad ?? "").trim();
    return s.length >= 26 && !/\s/.test(s);
  }
  function validateAddressForNetwork(ad, networkOrSymbol) {
    const s = String(ad ?? "").trim();
    if (!s || /\s/.test(s)) return false;
    const k = String(networkOrSymbol ?? "").toLowerCase();
    const rules = {
      btc: /^(bc1[ac-hj-np-z02-9]{11,71}|[13][a-km-zA-HJ-NP-Z1-9]{25,34})$/,
      bitcoin: /^(bc1[ac-hj-np-z02-9]{11,71}|[13][a-km-zA-HJ-NP-Z1-9]{25,34})$/,
      bch: /^(bitcoincash:[a-z0-9]{20,}|[13][a-km-zA-HJ-NP-Z1-9]{25,34})$/,
      "bitcoin cash": /^(bitcoincash:[a-z0-9]{20,}|[13][a-km-zA-HJ-NP-Z1-9]{25,34})$/,
      eth: /^0x[a-fA-F0-9]{40}$/,
      ethereum: /^0x[a-fA-F0-9]{40}$/,
      polygon: /^0x[a-fA-F0-9]{40}$/,
      arbitrum: /^0x[a-fA-F0-9]{40}$/,
      optimism: /^0x[a-fA-F0-9]{40}$/,
      avalanche: /^0x[a-fA-F0-9]{40}$/,
      sol: /^[1-9A-HJ-NP-Za-km-z]{32,44}$/,
      solana: /^[1-9A-HJ-NP-Za-km-z]{32,44}$/,
      xrp: /^r[1-9A-HJ-NP-Za-km-z]{24,34}$/,
      "xrp ledger": /^r[1-9A-HJ-NP-Za-km-z]{24,34}$/,
      ltc: /^(ltc1[ac-hj-np-z02-9]{11,71}|[LM3][a-km-zA-HJ-NP-Z1-9]{25,34})$/,
      litecoin: /^(ltc1[ac-hj-np-z02-9]{11,71}|[LM3][a-km-zA-HJ-NP-Z1-9]{25,34})$/,
      doge: /^[DA9][a-km-zA-HJ-NP-Z1-9]{25,39}$/,
      dogecoin: /^[DA9][a-km-zA-HJ-NP-Z1-9]{25,39}$/
    };
    const re = rules[k];
    return re ? re.test(s) : validateWalletAddress(s);
  }
  function isWeakPinValue(pin) {
    const p = String(pin ?? "");
    return /^(\d)\1{5}$/.test(p) || "0123456789012345".includes(p) || "9876543210987654".includes(p);
  }
  function normalizeBip39Words(input) {
    return String(input ?? "").toLowerCase().split(/[\s,;]+/).map((x) => x.replace(/[^a-z]/g, "")).filter(Boolean);
  }
  function coinFromTuple(t) {
    return { name: t[0], symbol: t[1], color: t[2], icon: t[3], balance: t[4], priceBRL: t[5], change: t[6], address: t[7], network: t[8], fee: t[9] };
  }
  function coinToTuple(c) {
    return [c.name, c.symbol, c.color, c.icon, c.balance, c.priceBRL, c.change, c.address, c.network, c.fee];
  }
  function coinsFromTuples(tuples) {
    return tuples.map(coinFromTuple);
  }
  function asCoin(coin) {
    return Array.isArray(coin) ? coinFromTuple(coin) : coin;
  }
  function qrSvg(seed) {
    let s = 0;
    for (const ch of String(seed ?? "")) s = s * 31 + ch.charCodeAt(0) >>> 0;
    const r = () => (s = s * 1664525 + 1013904223 >>> 0) / 4294967296;
    let o = "";
    const f = (x, y) => `<rect x="${x}" y="${y}" width="7" height="7" rx="1.5" fill="#221246"/><rect x="${x + 1}" y="${y + 1}" width="5" height="5" rx="1" fill="#fff"/><rect x="${x + 2}" y="${y + 2}" width="3" height="3" rx=".6" fill="#7c4dff"/>`;
    for (let y = 0; y < 29; y++) for (let x = 0; x < 29; x++) {
      if (x < 8 && y < 8 || x > 20 && y < 8 || x < 8 && y > 20 || x >= 9 && x <= 19 && y >= 9 && y <= 19) continue;
      if (r() > 0.5) o += `<rect x="${x}" y="${y}" width="1" height="1" rx=".25" fill="${r() > 0.78 ? "#ff5ca8" : "#221246"}"/>`;
    }
    return o + f(0, 0) + f(22, 0) + f(0, 22);
  }
  function calcSendState({ qtyRaw, coin, spdMult }) {
    const c = asCoin(coin);
    const raw = parseQtyBR(qtyRaw);
    const fee = c.fee * spdMult;
    const baseFeeBRL = c.fee * c.priceBRL;
    const brl = raw * c.priceBRL;
    const short = raw + fee > c.balance;
    return { raw, fee, baseFeeBRL, brl, short, disp: c.balance, sym: c.symbol };
  }
  return __toCommonJS(wallet_core_exports);
})();
if(typeof module==='object'&&module.exports){module.exports=WalletCore;}
