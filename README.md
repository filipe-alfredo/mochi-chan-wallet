# Mochi-chan Wallet

Interface de carteira cripto (UI/demo) construída com React, Vite e TypeScript. O projeto simula fluxos de onboarding, criação/importação de cofre, envio/recebimento, histórico e segurança, com foco em experiência visual e migração incremental de legado.

> **Status:** projeto local/demo. Vários textos e comportamentos na UI são ilustrativos (ex.: biometria, derivação de endereços no import, assinatura/transmissão). Não tratar como produto de custódia pronto para produção sem auditoria de segurança, criptografia real e revisão de backend.

## Recursos principais

- **Shell responsivo**: mobile preservado; desktop com sidebar de identidade, painel contextual (“Painel Guardião”) e layouts em colunas — navegação por hash.
- **Onboarding e cofre**: criar cofre, gerar frase demo, quiz, PIN; importar frase BIP39 com validação de checksum.
- **Carteira**: tela inicial com saldo/ativos, receber (QR/endereço), enviar (validação por rede, cálculo de taxa, hold-to-sign simulado), histórico e segurança/stealth.
- **Core testável**: utilitários de domínio em `src/js/core/wallet-core.ts` (formatação, validação, cálculo de envio, QR, adapters).

## Pré-requisitos

- Node.js (projeto validado localmente com Node 26; CI usa Node 22).
- npm.

## Início rápido

```bash
npm install
npm run dev
```

O Vite inicia o servidor de desenvolvimento (URL exibida no terminal).

## Scripts úteis

| Comando | Finalidade |
|---|---|
| `npm run dev` | Servidor de desenvolvimento Vite |
| `npm run build` | `build:core` + `typecheck` + build Vite |
| `npm run preview` | Preview do build |
| `npm start` | Servidor estático simples (`scripts/server.cjs`) |
| `npm run typecheck` | TypeScript `--noEmit` |
| `npm run test:unit` | `build:core` + Node tests (`tests/unit/*.cjs`) |
| `npm run test:ui` | Vitest + Testing Library (jsdom) |
| `npm run test:e2e` | Playwright E2E |
| `npm run test:coverage` | Vitest coverage (v8) |
| `npm run check` | typecheck + test + build |

## Layout da raiz

Arquivos obrigatórios por convenção permanecem na raiz: `package.json`, `package-lock.json`, `index.html` (entry do Vite), `tsconfig.json`, `tsconfig.tests.json`, configs de Vite/Vitest/Playwright e os documentos de governança (`README.md`, `LICENSE`, `SECURITY.md`, `AGENTS.md`, `.gitignore`). Scripts executáveis ficam em `scripts/` (`server.cjs`, `check-budget.cjs`); novos scripts devem seguir essa convenção.

## Documentação

- [Índice de documentação](./docs/README.md)
- [Arquitetura](./docs/architecture/overview.md)
- [Setup de desenvolvimento](./docs/development/setup.md)
- [Scripts e configuração](./docs/reference/scripts-and-config.md)
- [Contexto para IA](./docs/ai/project-context.md)
- [Roadmap de produto](./docs/roadmap/product-roadmap.md)
- [Threat model](./docs/security/threat-model.md)
- [Integração blockchain (contrato)](./docs/architecture/blockchain-integration.md)

## Licença

Distribuído sob a licença [MIT](./LICENSE).