# Netlify Functions — Backend (Supabase + TypeScript)

Rotas (serverless) sob `/.netlify/functions/*`:

- `GET /.netlify/functions/health` — status do serviço
- `GET|POST /.netlify/functions/catalog?store_id=...` — lista/cria produtos
- `GET|POST /.netlify/functions/orders?store_id=...` — lista/cria pedidos
- `GET /.netlify/functions/prospect?destination_region=...&category=...` — lista sinais de prospecção (filtros opcionais)

Headers obrigatórios:
- `Authorization: Bearer <supabase-jwt>` — JWT de usuário autenticado; RLS aplicado pelo Supabase
- `Content-Type: application/json` para POST/PUT
- `Idempotency-Key: <uuid>` (opcional) — aceito e ecoado

Payloads (exemplos):
- POST /catalog:
```json
{ "store_id": "store_123", "title": "Product X", "price_usd": 19.99, "sku": "SKU-001" }
```
- POST /orders:
```json
{ "store_id": "store_123", "product_id": "prod_abc", "quantity": 2, "status": "pending" }
```

Paginação, rate limits e erros:
- Paginação: usar `limit`/`offset` (a implementar nas próximas versões).
- Rate limits: aplicar no edge/gateway. Respostas seguem padrão `{ error: { code, message } }`.
- CORS: liberado para `*` no MVP.

Variáveis de ambiente (Netlify → Site settings → Environment):
- Supabase (Functions):
  - `VITE_SUPABASE_URL`
  - `VITE_SUPABASE_ANON_KEY`
- Gateways (placeholders para modo TEST/sandbox):
  - `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET`
  - `PAYPAL_CLIENT_ID`, `PAYPAL_SECRET`
- Fornecedores (quando integrar):
  - `SUPPLIERS_ALIEXPRESS_API_KEY`, `SUPPLIERS_AMAZON_API_KEY`

Observações:
- Não usar service role em endpoints públicos. O JWT do usuário é exigido e RLS no Supabase controla o acesso por `store_id`.
- Tabelas esperadas: `products`, `orders`, `product_signals` (ou `prospect_signals` como fallback).