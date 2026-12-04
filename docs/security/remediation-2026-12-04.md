# Remediação de segurança — 2026-12-04

Implementação autorizada dos achados da auditoria Shadowguard e do quick win da auditoria Runesmith.

## Implementado

| ID | Ação | Evidência |
|---|---|---|
| SEC-01 | PBKDF2-HMAC-SHA256 310k → **600.000** iterações; `isWeakPinValue` rejeita sequências, repeats e padrões ABABAB/ABCABC | `src/js/core/vault.ts` (`VAULT_ITERATIONS`), `wallet-core.ts`; teste unitário em `tests/unit/vault.test.ts` |
| SEC-02 | Importação BIP39 **fail-closed** quando `crypto.subtle` não existe (bloqueia “Continuar”); teste automatizado sem `subtle` | `ImportWalletFlow.tsx:54`, `tests/unit/ui.test.tsx` |
| SEC-03 | QR real gerado pela biblioteca mantida `qrcode` (`QRCode.create`), renderizado como `<rect>` React; sem QR customizado; E2E conta >100 módulos; **decode independente ZXing** reconstrói o endereço exato | `wallet-core.ts::qrMatrix`, `ReceiveScreen.tsx`, `tests/unit/qr-decode.test.ts`, `@zxing/library` |
| SEC-04 | EIP-55; Base58Check; **bech32/bech32m** BTC/LTC; **cashaddr BCH**; **XRP Ripple base58+checksum**; SOL base58-32; redes desconhecidas rejeitadas | `@scure/base`, `cashaddrjs`, `@noble/hashes`; `src/js/core/address-checksum.ts`; testes unitários |
| SEC-05 | CSP injetada **apenas no build**; **self-host de fontes** (`@fontsource` latin) remove Google Fonts externo; CSP `style-src/font-src self` | `vite.config.ts`, `index.html`, `src/main.tsx`, `package.json`; `npm run perf:budget` |
| SEC-06 | Frase de criação rotulada explicitamente como demonstração, não BIP39 | `CreateWalletFlow.tsx` (step 2) |
| SEC-07 | `dangerouslySetInnerHTML` removido do QR; Mascot mantém guard defensivo contra padrões de script/evento | `ReceiveScreen.tsx`, `Mascot.tsx` |
| SEC-08 | Servidor estático usa `path.relative()` para contenção (em vez de `startsWith`) | `scripts/server.cjs` |
| Runesmith | `server.cjs` movido para `scripts/server.cjs`; raiz documentada em `README.md` | `package.json`, `tests/unit/smoke.test.cjs`, docs |

## Pendências / resíduos honestos

- **PIN continua com 6 dígitos** (~20 bits): 600k iterações elevam o custo, mas não compensam entropia baixa contra ataque offline. Decisão tomada pelo usuário: **manter 6 dígitos + 600k** no escopo demo; não é adequado para custódia real.
- **SRI/self-host das fontes:** fontes agora **self-hosted** same-origin; SRI não aplicado porque CSS `@font-face` não tem o mesmo mecanismo simples de `integrity`; CSP reduz terceiros.
- **SOL:** Solana não tem checksum no endereço; validamos base58 + 32 bytes. Fechar totalmente exige verificação on-chain.
- **SEC-09 (GitHub):** `secret_scanning_non_provider_patterns` e `validity_checks` seguem `disabled` — API não persiste; requer ativação manual na UI.
- **Sentinel residual restante:** `visual.spec.ts` ignorado em CI; snapshots `win32`; cross-platform visual regression não fechado. `typecheck:tests` criado em `tsconfig.tests.json`.
- **Bundle:** JS ~358,3 kB raw / ~116,8 kB gzip; budget atualizado explicitamente para **400/130** dado checksums multi-chain + QR + fontes self-hosted; não é remoção de gate.

## Verificação executada

- `npm run typecheck` ✅
- `npm test` ✅ (17 unit + 16 UI)
- `npm run build` ✅
- `npm run perf:budget` ✅ + `npm run typecheck:tests` ✅
- `npx playwright test` ✅ (11 testes, incluindo QR real independente e vault lock)
- Smoke do build com CSP: título carregado, botão visível, **0 erros de console**
- `npm audit` (realizado na auditoria): 0 advisories em 2026-12-04 — não é prova de ausência de vulnerabilidades.

**Fechamento:** SEC-01 a SEC-08 corrigidos no escopo demo; SEC-09 depende de ação manual no GitHub. Nenhuma mudança permite uso com fundos reais — ver `threat-model.md`.
