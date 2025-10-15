# Convenções de API e Padrões de Resposta

Este documento complementa o `backend.yaml` com detalhes de comportamento, erros, paginação, limites e idempotência, além de diretrizes de qualidade.

## Padrão de Resposta
- Sucesso (lista):
  ```json
  { "meta": { "page": 1, "page_size": 20, "total": 120 }, "items": [ ... ] }
  ```
- Sucesso (recurso):
  ```json
  { "data": { ... }, "meta": { "request_id": "..." } }
  ```
- Erro:
  ```json
  { "error": { "code": "VALIDATION_ERROR", "message": "Campo inválido", "details": { "field": "..." }, "request_id": "..." } }
  ```

## Validação
- Backend valida tipos, presença de campos obrigatórios e semântica (ex.: `status` permitido).
- Frontend usa zod para validação prévia com mensagens i18n.

## Paginação
- `page` e `page_size` conforme `backend.yaml`.
- Respostas sempre incluem `meta.total`.

## Limites e Idempotência
- Rate limits: leitura 60/min, escrita 30/min. Headers `X-RateLimit-*` devolvidos.
- `Idempotency-Key`: obrigatório em POST criadores. TTL 24h. Replays devolvem `Idempotent-Replay: true`.

## Segurança
- Bearer JWT obrigatório, exceto `health` e webhooks assinados.
- RLS ativo. Nenhum endpoint público usa service role.
- Sanitização e limites de payload (máx 1MB).
- CORS restrito a domínios conhecidos.

## Observabilidade
- `X-Request-Id` em toda resposta. Logs vinculam request_id e ação.
- `audit_logs` registra CRUD com `actor_id`, `store_id`, `resource`, `action`.

## Internacionalização
- `Accept-Language` consumido pelo frontend. Backend retorna códigos/keys de erro; o texto final é responsabilidade do frontend i18n.

## Convenções de nomenclatura
- Recursos no plural (`products`, `orders`).
- Campos em `snake_case` no banco; no JSON podem ser `camelCase` se conveniente (mantendo consistência).

## Status e SLAs
- `orders.status`: `created|paid|processing|shipped|delivered|cancelled|refunded`.
- `sla_days`: definido por política do store/região e logística.

## Webhooks
- Stripe/PayPal são confiáveis apenas mediante validação de assinatura; processar eventos idempotentemente.
- Respostas sempre `200` após processamento; reprocessamentos devem detectar duplicidade via `payment_records`.

## Versionamento
- `X-API-Version: 1`. Mudanças breaking exigem nova versão e depreciação gradual.

## Segurança dos Provedores
- Credenciais de fornecedores (AliExpress/Amazon) e pagamentos permanecem apenas nas envs das funções.
- Não expor payloads sensíveis ao cliente.

## Testes
- Unitários e integração para helpers (`utils/`) e funções.
- E2E básico via Playwright para fluxos principais.