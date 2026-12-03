# Referência — scripts e configuração

## Scripts (`package.json`)

| Script | Comando | Observação |
|---|---|---|
| `dev` | `vite` | Dev server React/Vite |
| `build:core` | `esbuild src/js/core/wallet-core.ts ... --outfile=src/js/core/wallet-core.cjs` | Gera CJS/IIFE para compat/testes |
| `build` | `npm run build:core && tsc --noEmit && vite build` | Build de produção |
| `preview` | `vite preview` | Preview do `dist/` |
| `start` | `node server.cjs` | Static server simples |
| `typecheck` | `tsc --noEmit` | Checagem TS |
| `test:unit` | `npm run build:core && node --test tests/wallet-core.test.cjs tests/smoke.test.cjs` | Core + smoke HTTP |
| `test:ui` | `vitest run` | UI tests jsdom |
| `test:e2e` | `playwright test` | E2E (requer browser) |
| `test:coverage` | `vitest run --coverage` | Coverage v8 (Vitest) |
| `test` | `npm run test:unit && npm run test:ui` | Suite padrão (sem E2E) |
| `check` | `npm run typecheck && npm test && npm run build` | Gate local completo |

## Arquivos de configuração

| Arquivo | Papel |
|---|---|
| `vite.config.ts` | Build Vite, input `index.html` |
| `vitest.config.ts` | jsdom, setup, coverage v8, include `tests/**/*.test.{ts,tsx}` |
| `playwright.config.ts` | E2E em `e2e/`, webServer Vite porta 4173 |
| `tsconfig.json` | TS strict, `react-jsx`, noEmit |
| `.github/workflows/ci.yml` | CI: typecheck, unit, coverage, playwright, build, artifact coverage |
| `server.cjs` | Servidor estático; tipos MIME básicos; default `index.html` |

## Variáveis de ambiente

| Variável | Default | Efeito |
|---|---:|---|
| `PORT` | `3000` | Porta do `server.cjs` |
| `NO_OPEN` | vazio | Se `1`, evita abrir browser no `server.cjs` |

## Artefatos gerados

- `src/js/core/wallet-core.cjs` — gerado por `build:core` (fonte: `wallet-core.ts`).
- `dist/` — saída do Vite build.
- `coverage/` — relatórios de cobertura Vitest.