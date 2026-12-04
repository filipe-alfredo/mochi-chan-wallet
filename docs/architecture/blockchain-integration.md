# Integração Blockchain — contrato do adapter (NOT_IMPLEMENTED)

> Estado: **especificado, não implementado**. Implementar rede real exige escolha de provider/endpoint, chaves de API e decisão de custódia. Não há backend neste repositório.

## Contrato mínimo do provider

```ts
export interface ChainProvider {
  getBalances(addresses: string[]): Promise<Array<{ symbol: string; network: string; amount: string }>>;
  getTransactions(address: string, limit: number): Promise<Array<{
    hash: string; symbol: string; type: 'in' | 'out'; amount: string;
    status: 'pending' | 'confirmed'; confirmations: number; timestamp: number;
  }>>;
  estimateFee(symbol: string, speed: 'slow' | 'standard' | 'fast'): Promise<{ amount: string; etaSeconds: number }>;
  broadcast(signedTx: string): Promise<{ hash: string }>;
}
```

## Regras de segurança (obrigatórias antes de implementar)

1. **Nunca** enviar seed/PIN/private key ao provider; assinatura deve acontecer localmente (ou em hardware).
2. Validar endereço por rede **antes** de estimar taxa e novamente antes de broadcast (TOCTOU).
3. Exibir rede, destino, valor, taxa e total estimado em uma etapa de revisão; exigir gesto explícito do usuário.
4. Tratar erros de rede sem vazar detalhes de infraestrutura; não logar respostas com dados sensíveis.
5. Timeouts, retries com backoff e idempotência por hash de transação.
6. Nenhum fallback silencioso para dados fictícios em modo produção; dados demo apenas com rótulo explícito.

## Critérios de aceite para implementação futura

- Adapter por rede com testes de contrato (mock) e pelo menos um teste de integração contra testnet.
- `calcSendState` e `validateAddressForNetwork` continuam sendo a fonte canônica de validação/cálculo.
- Histórico real com status/confirmações e link para explorer.
- Testes E2E cobrindo saldo insuficiente, taxa, endereço inválido e falha de rede.
- Threat model atualizado após escolha de custódia (ver `docs/security/threat-model.md`).

## Decisões pendentes (bloqueiam implementação)

- Provider por rede (RPC próprio vs indexador hospedado) e limites de requisição.
- Custódia: non-custodial local (WebCrypto/hardware) vs custodial (backend HSM/KMS).
- Redes suportadas na primeira versão e política de depreciação.
- Observabilidade e tratamento de incidentes (sem PII/seed em logs).

## Evidência atual

- `src/data/coins.ts` fornece dados estáticos; `src/features/send/SendScreen.tsx` simula assinatura com timer.
- `qrSvg()` gera visual ilustrativo, não QR decodificável.
- `src/js/core/vault.ts` cifra apenas estado não sensível; nenhuma chave real é armazenada.
