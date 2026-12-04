# Roadmap de Produto — Mochi-chan Wallet

## Baseline atual (evidência)

- **Estado:** SPA React + Vite + TypeScript, UI/demo de carteira cripto com fluxos simulados (`README.md`, `src/features/*`).
- **Já existe:** onboarding/create/import visual, send/receive/activity/protection, core puro (`wallet-core.ts`) com validação/formatação/cálculo/QR, testes unit/UI/E2E smoke, CI, docs base, AGENTS.md; shell desktop (`Painel Guardião`); **vault local cifrado + lock por PIN (escopo demo)**; QR real; axe automatizado (home); snapshots visuais locais; budget de bundle.
- **Lacunas críticas:** sem backend/integração blockchain real, sem custódia/assinatura real, sem persistência de carteira/config completa; UX honesta de demo precisa ser reforçada; **copy/estados/design tokens e a11y em todas as telas** ainda incompletos; cobertura E2E limitada; snapshot cross-platform no CI não fechado.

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

### Ganhos (classificação)

- **Confiança/segurança:** reduz risco percebido, fraude, perda e falsa sensação de custódia.
- **Clareza:** melhora compreensão, tomada de decisão e redução de erros.
- **Conversão/ativação:** remove atrito em onboarding, envio e recebimento.
- **Retenção/engajamento:** melhora retorno, revisão e recuperação.
- **Acessibilidade/inclusão:** teclado, leitor de tela, contraste, reduced-motion, mobile.
- **Performance/estabilidade:** menos jank, bundle menor, estados robustos.
- **Diferenciação/marca:** mantém identidade Mochi-chan sem prejudicar clareza.
- **Manutenibilidade:** tokens, componentes, estados e testes reduzem dívida.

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

## Oportunidades UX/Design encontradas (auditoria Artificer + QuestLord)

Auditoria somente leitura em `src/App.tsx`, `src/features/*`, `src/styles/main.css`, onboarding, navegação, `ProtectionScreen`, `SendScreen`, `ReceiveScreen`, `ActivityScreen`, Home. Mobile e `Painel Guardião` atuais devem ser preservados. Cada item foi organizado com o roadmap existente.

| ID | Prioridade | Oportunidade | Ganho principal | Evidência atual | Recomendação | Roadmap relacionado |
|---|---|---|---|---|---|---|
| **UX-01** | **P0** | **Honest trust copy / rótulo de simulação** | Confiança, reduz falsa sensação | `SendScreen` `done` diz “assinada… viajando pela rede”; `ProtectionScreen` “Cofre Blindado por Hardware”, “StrongBox”, biometria; `ImportWalletFlow` derivação ilustrativa; rail “11 redes conectadas” | Substituir por “demo/simulado”, não reivindicar hardware/biometria/rede real; separar capability real vs ilustrativa; `Send` só diz sucesso real após confirmação real | P0 escopo + Segurança de chaves |
| **UX-02** | **P0** | **Segurança no envio: não prefill self-send, valor não fingido** | Reduz erro crítico | `SendScreen` `useEffect` `setDest(c.address)`, `setQty(0.35 balance)`, `canReview` inclui self-address | `dest` vazio; endereço explícito; marcar “endereço próprio”; revisar rede+destino+valor+taxa+total; não simular sucesso real | P1 histórico real + P0 assinatura |
| **UX-03** | **P0** | **Protection/settings honesty + estado real** | Segurança + clareza | `bio`/`lock` local `useState`, `stealthDefault` salvo `false` não lido, `set.card` “biometria”/“12/24” sem backing | Só exibir controles implementados; sincronizar `stealth`, `bio`, `lock`, PIN; recovery/wipe real; `unknown` quando hardware não detectado | P0 autenticação + P2 backup |
| **UX-04** | **P1** | **Modelo de estados completo** | Robustez + clareza | App quase sem loading/error; `SendScreen` `toast`; `ReceiveScreen` clipboard fallback; `ActivityScreen` estático; `UnlockScreen` `busy`/`error` | `idle/loading/empty/error/success/pending/disabled`, `aria-live`, retry, copy fallback, safe error | P1 tratamento de erros |
| **UX-05** | **P1** | **Uma única entrada de valor** | Evita erro + clareza | `amt-wrap` `.amt` display não editável + `.field` quantidade editável; pt-BR comma | `inputMode=decimal`, um input canônico, `MAX/25/50/75`, live BRL, saldo insuficiente, `aria-describedby` | P1 core + i18n |
| **UX-06** | **P1** | **Confirmação transacional reforçada** | Reduz perda + auditabilidade | `sheet`, `hold-to-sign`, `maskedDest` com `<u>`, `kv`, hold por timer; `e as any` | `Editar`, `Cancelar`, `Revisar`, `Confirmar`; hold acessível (keyboard+pointer+screen reader), `aria-describedby`, texto não fingido; resumo final | P0 assinatura real |
| **UX-07** | **P1** | **Receber: share real + rede segura** | Conversão + menos erro | `Share` só toast “Invocando…”, `navigator.clipboard` só copy; `warn`; QR real | `navigator.share` + fallback clipboard; `aria-label`, `download`, `copiar endereço`, `copiar QR`; rede/ativo explícitos | P1 histórico + trust |
| **UX-08** | **P1** | **Atividade como extrato** | Retenção + clareza | `ActivityScreen` 5 itens fixos, sem filtro/detalhe/empty/loading | `role="list"`, filtros, `status`, `confirmações`, `explorer`, `load more`, `empty`, pending retry, detalhe | P1 histórico transacional |
| **UX-09** | **P1** | **Onboarding menos carga cognitiva + backup honesto** | Ativação + segurança | 24 palavras, quiz 3, PIN, `hold`, `reveal 45s`, `demo`, `DEMO` teste; `aria` | backup score, “não é BIP39”, `alias`, `bio` opcional honesto; mobile/desktop; não exigir hardware; reduzir “magic” no fluxo crítico | P0 auth + P2 backup |
| **UX-10** | **P1** | **Acessibilidade em todas as telas** | Inclusão + qualidade | axe home only; `role=button` divs; `aria-hidden`; `div` `role=switch`; `tablist`; `sr-only`; `focus-visible` | a11y E2E send/receive/activity/prot/onboarding/unlock/sheet; `aria-describedby`, focus trap/return, `prefers-reduced-motion`, contrast | P1 WCAG básica |
| **UX-11** | **P1** | **Stealth mode consistente + persistente** | Privacidade + confiança | `stealth` oculta home values, rail, `body`, `Protection`; `stealthDefault` não lido | persistir preferência; ocultar ativos/activity/send sensível; `aria-pressed`, `aria-live`, não ocultar controles críticos | P0 persistência + segurança |
| **UX-12** | **P2** | **Design tokens + component library + remover inline style** | Manutenibilidade | `main.css` ~800 linhas, hardcoded colors, `.fx`, `@media`, `style={{}}`, `screen.h1`, `toast`; componentes duplicados | `tokens`, `Button`, `Card`, `Input`, `Sheet`, `Toast`, `ListRow`, `Status`, `layout`, `states`; mobile-first; visual snapshots CI | P2 design system |
| **UX-13** | **P2** | **Responsivo tablet + densidade** | Usabilidade | breakpoints 900/1280/1440; `.chips`, `.seg2`, `.screen`, `.fx-word`; mobile `390`, desktop | tablet 768/834; safe-area; `100dvh`; chips teclado; grid não stretch; `minmax`; `content-max` | P2 performance + Painel Guardião |
| **UX-14** | **P2** | **Copy tone: profissional + Mochi sutil** | Diferenciação + confiança | “Canalizando assinatura”, “nenhuma chave…”, “Cofre Astral”, `w-kawaii`, `Magic`, `não foi possível`, etc | `Mochi-chan` + `Guardiã` sutil; linguagem simples; sem promessas críticas; i18n-ready | P2 design + docs |
| **UX-15** | **P2** | **Performance/animação budget** | Estabilidade | orbs, `float`, `ping`, `ripple`, `orbit`, `fx`, `transition`, `setInterval`, `requestAnimationFrame`, fonts self-hosted; budget JS | `prefers-reduced-motion`, `will-change`, `contain`, `content-visibility`, `React.memo`, `useReducedMotion`, font subsets, CLS; performance E2E | P2 performance offline |
| **UX-16** | **P3** | **i18n/formatação + progressive disclosure** | Mercado | pt-BR hardcoded, BRL, `fmtBRL/fmtQty`, `.sub` | i18n, locale number/currency, `Intl`, docs, progressive disclosure | P2 i18n |

## Direções consideradas (Artificer)

1. **Continuar Painel Guardião (recomendado):** preservar mobile, melhorar clareza/trust em cima do atual.
2. **Modo Pro (densidade financeira):** não adotar como padrão; apenas densidade opcional.
3. **Bento lúdico:** mais memorável, mas pior para fluxos críticos; não recomendar.
4. **Fintech clássico:** seguro, porém sacrifica identidade; não recomendar.

**Prioridade:** P0 honest trust + segurança de envio antes de qualquer expansão visual. P1 core UX/a11y antes de P2 design system. P2/P3 só depois.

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