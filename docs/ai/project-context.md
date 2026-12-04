# AI Project Context (L1)

> Contexto essencial para tarefas assistidas por IA neste repositório. Mantenha curto; consulte docs L2/L3 quando necessário.

## O que é este repo

- **Mochi-chan Wallet**: SPA React + Vite + TypeScript, UI/demo de carteira cripto.
- **Não é produto de custódia pronto para produção**. UI contém comportamentos ilustrativos/demo.

## Estrutura-chave

- `src/App.tsx` — shell, hash nav, onboarding/create/import overlays, stealth.
- `src/features/*` — telas/fluxos (home, receive, send, activity, protection, onboarding).
- `src/js/core/wallet-core.ts` — domínio puro (formatação, validação, BIP39, calcSendState, qrSvg, adapters). `wallet-core.cjs` é gerado.
- `src/data/coins.ts` — dados canônicos de moedas/atividades.
- `tests/` — Node unit/smoke + Vitest UI. `tests/e2e/` — Playwright.

## Comandos verificados

```bash
npm run typecheck
npm run test:unit
npm run test:ui
npm run test:e2e
npm run build
npm run check
```

## Regras de trabalho

- **Evidência antes de afirmar.** Não inventar comportamento de cripto/segurança.
- **Não editar `wallet-core.cjs` manualmente**; editar `wallet-core.ts` e rodar `build:core`.
- **Preservar compatibilidade de comportamento** ao mudar fluxos; adicionar/atualizar testes.
- **Mudanças de UI:** validar responsividade desktop/mobile e acessibilidade básica.
- **Segurança:** nunca adicionar segredos reais, seed real, ou chaves privadas; tratar dados sensíveis como demo.

## Onde aprofundar

- [Arquitetura](../architecture/overview.md)
- [Setup](../development/setup.md)
- [Scripts/config](../reference/scripts-and-config.md)