# Arquitetura — visão geral

## Resumo

Mochi-chan Wallet é uma SPA React + TypeScript empacotada com Vite. O app simula uma carteira cripto com UI responsiva e fluxos de onboarding/carteira. Há um core de domínio puro em TypeScript (`wallet-core.ts`) compilado também para CJS para testes/compatibilidade.

## Stack (evidência)

- **UI:** React 19, CSS em `src/styles/main.css` (`package.json`, `src/main.tsx`).
- **Build/dev:** Vite 7, plugin React (`vite.config.ts`).
- **Linguagem:** TypeScript strict (`tsconfig.json`).
- **Testes:** Node `--test` para core/smoke (`tests/*.cjs`), Vitest + Testing Library para UI (`tests/ui.test.tsx`), Playwright para E2E (`e2e/smoke.spec.ts`).
- **CI:** GitHub Actions `.github/workflows/ci.yml` (typecheck, unit, coverage, e2e, build).

## Estrutura principal

```text
src/
  App.tsx                 # Shell, navegação por hash, overlays de onboarding/create/import
  main.tsx                # Entry React
  components/             # CoinIcon, IconSprite, Mascot
  data/                   # coins.ts (modelo canônico), bip39-words.ts
  features/
    home/                 # HomeScreen
    receive/              # ReceiveScreen
    send/                 # SendScreen
    activity/             # ActivityScreen
    protection/           # ProtectionScreen
    onboarding/           # Onboarding/Create/Import
    shell/                # BottomNav
  js/core/
    wallet-core.ts        # Fonte de domínio/utilitários
    wallet-core.cjs       # Artefato gerado por build:core
  styles/main.css         # Estilos globais/responsivos
  utils/qr.ts             # Reexport de qrSvg
tests/                    # unit/smoke/UI tests
e2e/                      # Playwright smoke
server.cjs                # Servidor estático simples
```

## Fluxo de navegação

- `App.tsx` mantém `tab` sincronizado com `location.hash` (`home|receive|send|act|prot`).
- Antes de `entered`, exibe onboarding; create/import são overlays.
- Após concluir fluxo, `entered=true` e `BottomNav` é exibido.

## Domínio/core

`src/js/core/wallet-core.ts` centraliza funções puras/testáveis:

- Formatação/parsing BRL/quantidade.
- Escape HTML.
- Validação de endereço por rede/símbolo.
- Regras de PIN fraco e normalização BIP39.
- Adapters `CoinTuple` <-> `Coin` canônico.
- `calcSendState` para cálculo de envio.
- `qrSvg` determinístico para QR visual.

## Limites e avisos (evidência de UI/código)

- A UI contém mensagens de “demo/exemplo ilustrativo”; não há backend real de blockchain/custódia neste repo.
- A importação confirma endereços de forma ilustrativa na UI React atual.
- `wallet-core.cjs` é artefato gerado; a fonte é `wallet-core.ts`. Evitar editar o `.cjs` manualmente.