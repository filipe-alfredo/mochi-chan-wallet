# Roadmap de Produto — Mochi-chan Wallet

## Baseline atual (evidência)

- **Estado:** SPA React + Vite + TypeScript, UI/demo de carteira cripto com fluxos simulados (`README.md`, `src/features/*`).
- **Já existe:** onboarding/create/import visual, send/receive/activity/protection, core puro (`wallet-core.ts`) com validação/formatação/cálculo/QR, testes unit/UI/E2E smoke, CI, docs base, AGENTS.md.
- **Lacunas críticas:** sem backend/integração blockchain real, sem custódia/assinatura real, sem persistência segura, cobertura E2E limitada, acessibilidade/performance não auditadas.

> Este roadmap prioriza evolução de demo para produto confiável. Itens de segurança e correção vêm antes de expansão de features.

## Entregas recentes

- **2026-12-04 — UX desktop (Painel Guardião):** sidebar de identidade, rail contextual, onboarding desktop, layouts em colunas por tela e contrato responsivo automatizado (E2E). Mobile preservado; verificado em 390/900/1024/1280/1600px.
- **2026-12-04 — Qualidade e segurança:** axe automatizado (0 violações high/critical), snapshots visuais locais, LICENSE MIT, threat model, vault local cifrado com lock por PIN (escopo demo) e budget de bundle no CI.
- **Pendente (bloqueado por decisão externa):** integração blockchain real — provider, custódia e redes precisam ser escolhidos; ver `docs/architecture/blockchain-integration.md`.

## Critérios de priorização

- **P0:** segurança, confiança, correção, bloqueadores de produto.
- **P1:** funcionalidade core de carteira e qualidade operacional.
- **P2:** experiência, escala e diferenciação.
- **P3:** exploração/otimizações pós-core.

## Roadmap priorizado

| Prioridade | Feature / iniciativa | Objetivo | Dependências | Critério de aceite (alto nível) | Risco se adiar |
|---:|---|---|---|---|---|
| P0 | **Modelo de ameaça & escopo de produto** | Definir se é demo, non-custodial, custodial, watch-only; documentar limites | Decisão do owner | Documento de escopo + threat model aprovado | Construir features na direção errada |
| P0 | **Segurança de chaves/secrets (real)** | Substituir fluxos simulados por desenho seguro (custódia, assinatura, armazenamento) | Escopo definido | Nenhuma seed/chave privada exposta em logs/UI/storage inseguro; revisão de segurança | Risco crítico de perda/roubo |
| P0 | **Persistência segura de estado** | Salvar carteira/config com criptografia adequada e migração de versão | Modelo de segurança | Estado persiste com lock/unlock, wipe seguro, testes | UX inutilizável / perda de dados |
| P0 | **Autenticação local real** | PIN/biometria reais conforme plataforma (WebAuthn/mobile bridge) | Persistência segura | PIN com hash/derivação adequada; biometria real onde suportado | Falsa sensação de segurança |
| P0 | **Pipeline de qualidade com gates** | Evitar regressões em fluxos críticos | CI existente | Coverage threshold, E2E obrigatório, lint/format, checks verdes | Regressões em produção |
| P1 | **Integração blockchain/wallet core real** | Endereços, saldo, fees e envio reais por rede suportada | P0 segurança | Adapter por rede, testes de integração/mock, erros tratados | Produto continua demo |
| P1 | **Gestão de contas/redes** | Suporte robusto a múltiplas contas/ativos/redes | Core real | Adicionar/remover/ocultar ativos; fontes de preço confiáveis | Escopo limitado/confuso |
| P1 | **Histórico transacional real** | Transações reais com status, confirmações, explorer links | Integração rede | Lista paginada, status atualizado, detalhes, retry | Baixa confiança do usuário |
| P1 | **Tratamento de erros e observabilidade** | Falhas claras e diagnósticos seguros | Core real | Erros de rede/validação/saldo tratados; telemetry sem PII/secrets | UX frágil em falha |
| P1 | **Acessibilidade (WCAG básica)** | Tornar app usável por teclado/leitor de tela | UI estável | Navegação teclado, foco, ARIA, contraste, testes a11y | Exclusão de usuários/risco legal |
| P2 | **Internacionalização e formatação** | Suporte i18n/moedas/locais | Base UI | pt-BR/en, formatação de moeda/número por locale | Limite de mercado |
| P2 | **Performance e offline resiliente** | Carregamento rápido e comportamento em rede instável | Observabilidade | Budget de bundle, cache seguro, estados offline | Churn em mobile/rede ruim |
| P2 | **Backup/recuperação avançada** | Fluxos seguros de recovery, export, verificação | P0 segurança | Backup verificado, recovery testado, UX anti-phishing | Perda permanente de fundos |
| P2 | **Design system e tokens** | Consistência visual e manutenção | UI estabilizada | Componentes reutilizáveis, tokens, documentação visual | Dívida UI crescente |
| P3 | **Notificações e alertas** | Avisar recebimentos/confirmações/risco | Backend/integração | Notificações opt-in, privacidade preservada | Menor engajamento |
| P3 | **Recursos avançados** | Swap, NFTs, multisig, hardware wallet, etc. | Core maduro | Cada feature com threat model e testes próprios | Complexidade prematura |

## Sequenciamento sugerido (ondas)

1. **Onda 0 — Fundação (P0):** escopo/threat model, persistência segura, auth real, gates de qualidade.
2. **Onda 1 — Core real (P1):** integração de rede, contas/ativos, histórico real, erros/observabilidade.
3. **Onda 2 — Confiança/escala (P1/P2):** a11y, i18n, performance/offline, backup/recovery.
4. **Onda 3 — Expansão (P3):** features avançadas somente após segurança e core estáveis.

## Riscos e observações

- **Segurança:** qualquer feature que toque chaves/transações exige revisão específica; não reutilizar padrões demo.
- **Regulatório/compliance:** pode variar por jurisdição e tipo de custódia — validar antes de lançamento.
- **Testes:** expandir Playwright para fluxos completos e mobile/desktop; adicionar security tests e mocks de rede.
- **Documentação:** manter README/docs/roadmap atualizados por release; registrar ADRs para decisões de segurança/arquitetura.