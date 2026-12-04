# Arquitetura — visão geral

## Resumo

Mochi-chan Wallet é uma SPA React + TypeScript empacotada com Vite. O app simula uma carteira cripto com UI responsiva e fluxos de onboarding/carteira. Há um core de domínio puro em TypeScript (`wallet-core.ts`) compilado também para CJS para testes/compatibilidade.

## Stack (evidência)

- **UI:** React 19, CSS em `src/styles/main.css` (`package.json`, `src/main.tsx`).
- **Build/dev:** Vite 7, plugin React (`vite.config.ts`).
- **Linguagem:** TypeScript strict (`tsconfig.json`).
- **Testes:** Node `--test` para core/smoke (`tests/unit/*.cjs`), Vitest + Testing Library para UI (`tests/unit/ui.test.tsx`), Playwright para E2E (`tests/e2e/smoke.spec.ts`).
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
tests/                    # testes centralizados
  unit/                   # Node core/smoke + Vitest UI
  e2e/                    # Playwright E2E + snapshots
scripts/
  server.cjs              # Servidor estático simples
  check-budget.cjs        # budget de bundle
```

## Fluxo de navegação

- `App.tsx` mantém `tab` sincronizado com `location.hash` (`home|receive|send|act|prot`).
- Antes de `entered`, exibe onboarding; create/import são overlays.
- Após concluir fluxo, `entered=true` e `BottomNav` é exibido.

## Experiência desktop (Painel Guardião)

O layout desktop é progressivo e não altera o mobile:

- **Sidebar** (`desk-brand` + `nav`): identidade do cofre e navegação em coluna, fixa à esquerda a partir de 900px.
- **Rail contextual** (`desk-rail`): dicas por tela, estado do cofre e nota de segurança; exibido a partir de 1280px, com espaço reservado no conteúdo.
- **Conteúdo em colunas**: Home (hero/ações + ativos/histórico), Enviar (formulário + resumo sticky), Receber (QR + endereço/ações), Histórico (lista em colunas) e Segurança (card de escudo + ajustes).
- **Larguras por função**: formulários limitados, listas compactas e sem `max-width` genérico aplicado a todos os filhos. A lista de ativos tem altura máxima com scroll interno no desktop.
- **Breakpoints**: base mobile; 900px desktop compacto; 1280px rail; 1440px histórico recente em duas colunas.

Os componentes de shell são renderizados somente após entrar no cofre e usam `display:none` no mobile, preservando o fluxo original.

## Domínio/core

`src/js/core/wallet-core.ts` centraliza funções puras/testáveis:

- Formatação/parsing BRL/quantidade.
- Escape HTML.
- Validação de endereço por rede/símbolo.
- Regras de PIN fraco e normalização BIP39.
- Adapters `CoinTuple` <-> `Coin` canônico.
- `calcSendState` para cálculo de envio.
- `qrSvg` determinístico para QR visual.

## Estado local e integração

- `src/js/core/vault.ts`: vault local cifrado (PBKDF2-SHA256 + AES-GCM) para estado não sensível; exige PIN após recarregar. Não armazena seed/chave privada.
- Integração com redes reais ainda não existe: contrato do adapter e decisões pendentes em [blockchain-integration.md](./blockchain-integration.md).
- Segurança e escopo: [threat-model.md](../security/threat-model.md).

## Limites e avisos (evidência de UI/código)

- A UI contém mensagens de “demo/exemplo ilustrativo”; não há backend real de blockchain/custódia neste repo.
- A importação confirma endereços de forma ilustrativa na UI React atual.
- `wallet-core.cjs` é artefato gerado; a fonte é `wallet-core.ts`. Evitar editar o `.cjs` manualmente.