# Setup de desenvolvimento

## Pré-requisitos

- Node.js e npm instalados. (Evidência local: Node 26 / npm 11; CI configurado com Node 22 em `.github/workflows/ci.yml`.)
- Para E2E: browsers Playwright (`npx playwright install chromium`).

## Instalação

```bash
npm install
```

## Executar localmente

```bash
npm run dev
```

Abre o app React via Vite. Para build estático com servidor simples:

```bash
npm run build
npm start
```

`npm start` executa `scripts/server.cjs` e serve `index.html` por padrão em `http://localhost:3000/` (ou `PORT`).

## Testes e qualidade

```bash
npm run typecheck      # TypeScript --noEmit
npm run test:unit      # build:core + node --test (core + smoke)
npm run test:ui        # Vitest + Testing Library
npm run test:e2e       # Playwright (requer browser instalado)
npm run test:coverage  # Vitest coverage (v8)
npm run check          # typecheck + test + build
```

> Nota: `npm test` executa `test:unit` + `test:ui`. `test:e2e` é separado.

## Build

```bash
npm run build
```

Pipeline: `build:core` (gera `src/js/core/wallet-core.cjs`) → `tsc --noEmit` → `vite build` (saída em `dist/`).

## Variáveis de ambiente

| Variável | Uso | Observado em |
|---|---|---|
| `PORT` | Porta do `scripts/server.cjs` | `scripts/server.cjs` (default 3000) |
| `NO_OPEN` | Se `1`, não abre browser automaticamente | `scripts/server.cjs` |

## Troubleshooting rápido

- **E2E falha por browser ausente:** rode `npx playwright install chromium`.
- **Testes de core inconsistentes após mudar TS:** rode `npm run build:core` ou `npm run test:unit` (já inclui build:core).
- **Porta ocupada no smoke/E2E:** smoke usa porta aleatória; Playwright usa 4173 por padrão (`playwright.config.ts`). Ajuste se necessário.