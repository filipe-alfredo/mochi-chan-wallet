# Índice de documentação

> Ponto de entrada da documentação do repositório. Esta página é navegacional; detalhes ficam nos documentos específicos.

## Comece por aqui

| Necessidade | Documento | Público |
|---|---|---|
| Visão geral e quick start | [../README.md](../README.md) | Todos |
| Estrutura e decisões técnicas | [architecture/overview.md](./architecture/overview.md) | Devs/maintainers |
| Rodar, testar e buildar | [development/setup.md](./development/setup.md) | Contribuidores |
| Scripts, portas e configuração | [reference/scripts-and-config.md](./reference/scripts-and-config.md) | Devs/CI |
| Contexto rápido para IA | [ai/project-context.md](./ai/project-context.md) | Agentes/AI-assisted dev |
| Roadmap de produto | [roadmap/product-roadmap.md](./roadmap/product-roadmap.md) | PM/Devs/Stakeholders |
| Threat model e escopo | [security/threat-model.md](./security/threat-model.md) | Segurança/Devs |
| Contrato de integração blockchain | [architecture/blockchain-integration.md](./architecture/blockchain-integration.md) | Arquitetos/Devs |

## Status da documentação

| Documento | Status | Última verificação | Observação |
|---|---|---:|---|
| `README.md` | active | 2026-12-04 | Baseado em `package.json`, estrutura de `src/`, scripts e testes locais; inclui shell desktop. |
| `docs/architecture/overview.md` | active | 2026-12-04 | Inclui a seção de experiência desktop (Painel Guardião). |
| `docs/development/setup.md` | active | 2026-12-03 | Comandos verificados contra `package.json`. |
| `docs/reference/scripts-and-config.md` | active | 2026-12-03 | Inclui variáveis `PORT`/`NO_OPEN` observadas em `scripts/server.cjs`. |
| `docs/ai/project-context.md` | active | 2026-12-03 | L1: contexto essencial, sem dump completo. |
| `docs/roadmap/product-roadmap.md` | active | 2026-12-04 | Roadmap priorizado; registra entregas de UX e segurança. |
| `docs/security/threat-model.md` | active | 2026-12-04 | Escopo demo declarado; não cobre uso com fundos reais. |
| `docs/architecture/blockchain-integration.md` | spec | 2026-12-04 | Contrato do adapter; implementação de rede real pendente. |