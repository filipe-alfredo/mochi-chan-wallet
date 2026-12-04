# Remediação de segurança — 2026-12-04

Implementação autorizada dos achados da auditoria Shadowguard e do quick win da auditoria Runesmith.

## Implementado

| ID | Ação | Evidência |
|---|---|---|
| SEC-01 | PBKDF2-HMAC-SHA256 310k → **600.000** iterações; `isWeakPinValue` rejeita sequências, repeats e padrões ABABAB/ABCABC | `src/js/core/vault.ts` (`VAULT_ITERATIONS`), `wallet-core.ts`; teste unitário em `tests/unit/vault.test.ts` |
| SEC-02 | Importação BIP39 **fail-closed** quando `crypto.subtle` não existe (bloqueia “Continuar”) | `ImportWalletFlow.tsx:54` |
| SEC-03 | QR real gerado pela biblioteca mantida `qrcode` (`QRCode.create`), renderizado como `<rect>` React; sem QR customizado | `wallet-core.ts::qrMatrix`, `ReceiveScreen.tsx`; E2E conta >100 módulos |
| SEC-04 | EIP-55 (keccak-256 via `@noble/hashes`) e Base58Check (double-SHA256) para endereços EVM/BTC/LTC/BCH/DOGE legados; redes desconhecidas são rejeitadas | `src/js/core/address-checksum.ts`, `wallet-core.ts::validateAddressForNetwork`; testes unitários |
| SEC-05 | CSP injetada **apenas no build** via `transformIndexHtml` (evita quebrar HMR) | `vite.config.ts`; `dist/index.html` contém a meta; smoke no build sem erros de console |
| SEC-06 | Frase de criação rotulada explicitamente como demonstração, não BIP39 | `CreateWalletFlow.tsx` (step 2) |
| SEC-07 | `dangerouslySetInnerHTML` removido do QR; Mascot mantém guard defensivo contra padrões de script/evento | `ReceiveScreen.tsx`, `Mascot.tsx` |
| SEC-08 | Servidor estático usa `path.relative()` para contenção (em vez de `startsWith`) | `scripts/server.cjs` |
| Runesmith | `server.cjs` movido para `scripts/server.cjs`; raiz documentada em `README.md` | `package.json`, `tests/unit/smoke.test.cjs`, docs |

## Pendências / resíduos honestos

- **PIN continua com 6 dígitos** (~20 bits): 600k iterações elevam o custo, mas não compensam entropia baixa contra ataque offline. Não alterado para preservar o fluxo e os testes; exige decisão de produto.
- **SRI/self-host das fontes não aplicado** — apenas CSP com allowlist. Google Fonts continua externo.
- **bech32 (bc1/ltc1), cashaddr BCH, SOL e XRP** continuam com validação por formato (sem checksum). EIP-55 e Base58Check cobrem os casos principais.
- **SEC-09 (GitHub):** `secret_scanning_non_provider_patterns` e `validity_checks` seguem `disabled` — API não persiste; requer ativação manual na UI.
- **QR real sem teste de decode** independente; validamos deterministicidade, diferença por seed e presença de >100 módulos no DOM.
- **Bundle:** JS passou de ~293 kB para ~329 kB raw (106,8 kB gzip), ainda dentro do budget (350/110). Headroom apertado — novas dependências exigirão revisão.

## Verificação executada

- `npm run typecheck` ✅
- `npm test` ✅ (17 unit + 14 UI)
- `npm run build` ✅
- `npm run perf:budget` ✅
- `npx playwright test` ✅ (11 testes, incluindo QR real e vault lock)
- Smoke do build com CSP: título carregado, botão visível, **0 erros de console**
- `npm audit` (realizado na auditoria): 0 advisories em 2026-12-04 — não é prova de ausência de vulnerabilidades.

**Fechamento:** SEC-01 a SEC-08 corrigidos no escopo demo; SEC-09 depende de ação manual no GitHub. Nenhuma mudança permite uso com fundos reais — ver `threat-model.md`.
