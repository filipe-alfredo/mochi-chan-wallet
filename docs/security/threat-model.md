# Threat Model & Product Scope — Mochi-chan Wallet

> Documento de segurança baseado em evidência do código local em 2026-12-04. Não afirma segurança absoluta. Escopo, controls e lacunas são separados explicitamente.

## 1. Escopo e decisão de produto (baseline)

**Escopo atual (evidência):** aplicação **demo / simulacro non-custodial de UI**. Não há backend, não há chave privada real, não há assinatura/transmissão de transação e não há persistência de cofre.

Evidências:
- `src/features/onboarding/CreateWalletFlow.tsx`: 24 palavras geradas a partir de um pool estático em memória (`BIP_SAMPLE`), mantidas apenas em estado React.
- PIN digitado fica em `pin`/`pinFirst` (useState) durante o fluxo. Ao concluir, `src/js/core/vault.ts` deriva uma chave com PBKDF2 (SHA-256, 310k iterações) e cifra com AES-GCM 256 apenas estado não sensível (`alias`, `createdAt`, `stealthDefault`). A frase de recuperação **nunca** é gravada.
- `src/features/send/SendScreen.tsx`: “hold-to-sign” é um timer que apenas altera estado; `sheet`/`done` são simulações visuais.
- `src/utils/qr.ts` + `wallet-core.ts::qrSvg`: o QR é um padrão visual determinístico (PRNG a partir do endereço), **não um QR escaneável codificando o endereço**.
- `src/features/receive/ReceiveScreen.tsx`: endereços vêm de dados estáticos (`src/data/coins.ts`); “copiar” usa `navigator.clipboard`.
- `src/App.tsx`: `entered` é estado volátil; recarregar a página exige desbloqueio com PIN (`UnlockScreen`) quando existe vault local; “Esqueci o PIN” apaga o vault e volta ao onboarding.

**Decisão recomendada:** manter o rótulo de **demo** até que os itens P0 do roadmap sejam concluídos. Qualquer uso com fundos reais exigiria escopo non-custodial/custodial formal, threat model específico, criptografia real e auditoria independente.

## 2. Assets e classificação

| Asset | Classificação | Localização / estado |
|---|---|---|
| Frase de recuperação (demo) | Sensível (mesmo sendo fictícia) | Memória do React; nunca em disco/rede |
| PIN (demo) | Sensível | Memória do React; nunca persistido |
| Endereços de demonstração | Público | `src/data/coins.ts` |
| Saldos/transações | Público (fictício) | `src/data/coins.ts` |
| Configuração de stealth | Não sensível | Estado React |
| Repositório/CI/token de Actions | Sensível (infra) | GitHub; `GITHUB_TOKEN` com permissões mínimas no CI |

## 3. Trust boundaries

1. **Usuário ↔ Browser:** tudo que o usuário digita (endereço, quantidade, PIN, alias) entra no cliente.
2. **Browser ↔ Repo estático (Vite/CDN):** bundle JS/CSS e fontes externas (`fonts.googleapis.com`, `fonts.gstatic.com`).
3. **Browser ↔ Navegador/SO:** clipboard, WebCrypto, `localStorage`/IndexedDB (hoje não usados).
4. **Dev/CI ↔ GitHub:** workflow, Dependabot, CodeQL, gitleaks, ruleset.

## 4. Adversários e paths de ataque (abstratos)

| Perfil | Capacidade | Path relevante hoje |
|---|---|---|
| Observador local | vê tela/RedDevTools | ler frases/PIN em memória via devtools ou snapshot de DOM |
| XSS | injetar script na página | roubar estado React; `dangerouslySetInnerHTML` é usado com SVG gerado internamente, sem dados do usuário |
| Phishing de endereço | induzir usuário a copiar endereço errado | UI avisa rede, mas QR não é funcional; não há verificação on-chain |
| Supply chain | comprometer dependency/action | mitigado parcialmente por lockfile, `npm ci`, actions pinadas, Dependabot, CodeQL, gitleaks |
| Dono do dispositivo | acesso físico/controle do browser | nenhuma proteção real se considerado produto: sem lock, sem crypto, sem persistência protegida |

## 5. Findings (contextuais ao estado atual)

### S-01 — Ausência de custódia e assinatura reais
- **Estado parcial (2026-12-04):** vault local cifrado com PIN implementado para estado não sensível;ainda não há chave privada real, assinatura ou broadcast. Não usar PIN/frase reais.
- **Categoria:** dados sensíveis insuficientemente protegidos / design (CWE-522 quando tratado como produto real).
- **Severidade contextual:** **High se o usuário acreditar ser carteira real**; **Info no escopo demo declarado**.
- **Evidência:** PIN e frase apenas em estado; `SendScreen` simula assinatura com timer.
- **Impacto:** perda/roubo de fundos se reutilizado com dados reais; falsa sensação de segurança.
- **Remediação:** manter disclaimers; nunca aceitar seed/PIN real; antes de produto, adotar WebCrypto + armazenamento protegido ou hardware-backed key store.
- **Risco residual:** alto enquanto rótulo demo for ignorado.

### S-02 — QR visual não é funcional
- **Categoria:** engano de interface / integridade de dados.
- **Severidade:** Medium (pode levar usuário a compartilhar endereço incorreto).
- **Evidência:** `qrSvg()` gera retângulos pseudoaleatórios; não há encoder de QR real.
- **Remediação:** usar biblioteca de QR estabelecida e testar decode do endereço; ou rotular claramente “visual ilustrativo”.
- **Estado:** documentado; não corrigido nesta rodada.

### S-03 — Sem CSP / SRI para recursos externos
- **Categoria:** configuração de segurança ausente (CWE-1021 relacionado a clickjacking/Script injection surface).
- **Severidade:** Low no demo; Medium se passar a lidar com valores reais.
- **Evidência:** `index.html` carrega Google Fonts sem `integrity`/`crossorigin` completo; nenhuma CSP.
- **Remediação:** CSP via build (`transformIndexHtml`) com allowlist de fontes; considerar self-host de fontes.
- **Estado:** recomendação; não aplicado para não quebrar HMR do Vite.

### S-04 — Superfície de injeção via `dangerouslySetInnerHTML`
- **Categoria:** XSS potencial (CWE-79).
- **Severidade:** Low (atualmente sem dados não confiáveis).
- **Evidência:** `Mascot.tsx` e `ReceiveScreen` (QR) usam `dangerouslySetInnerHTML`; conteúdo é gerado internamente, sem input do usuário.
- **Remediação:** manter revisão se qualquer um passar a receber dados externos; preferir SVG como elemento React.

### S-05 — Controles de supply chain e CI
- **Evidência:** `package-lock.json` + `npm ci`; actions pinadas por SHA; `permissions: contents: read`; gitleaks; Dependabot (npm + actions); CodeQL default setup; ruleset `main-protection`.
- **Verificação:** CI passou em PR de teste (#8); CodeQL com 0 alertas abertos; 1 alerta antigo `fixed`.
- **Risco residual:** `secret_scanning_non_provider_patterns` e `validity_checks` permanecem `disabled` (PATCH via API não persiste); admin bypass no ruleset é intencional para perfil single-maintainer.

## 6. Remediação priorizada

1. **Imediato (demo):** manter disclaimers e evitar uso com dados reais; documentar que QR é ilustrativo.
2. **Alta (produto):** threat model específico non-custodial; WebCrypto (PBKDF2/AES-GCM ou arquivo seguro), lock/unlock, wiping; nunca reutilizar PIN demo.
3. **Média:** QR real com decoder test; CSP self-hosted fonts; SRI onde aplicável.
4. **Maturidade:** auditoria independente, SBOM, signed releases, fuzzing de parser de endereço.

## 7. Validação e fechamento

- **Testado nesta rodada:** leitura de código, E2E (10 testes), axe (0 violações serious/critical), vault cifrado (4 testes unit + E2E de reload/lock), `gh api` para CodeQL/alerts/ruleset/PR de validação, budget de bundle.
- **Não testado:** pentest, análise de dependências CVE, decode de QR, leitor de tela real, hardware-backed keystore, resistência do PIN a ataques offline (PBKDF2 é mitigating, não garantia).
- **Fechamento:** **Parcial**. Aceitável como demo com riscos documentados; **não fechado para uso com fundos reais**. Reabrir se escopo mudar ou se dados sensíveis reais forem introduzidos.
