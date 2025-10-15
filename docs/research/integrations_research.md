# Integrações — Foco em Pedidos (Suppliers e Pagamentos)

Contexto: este documento consolida a pesquisa para implementar o módulo Pedidos usando Netlify Functions + Supabase (RLS) conforme as especificações:
- OpenAPI: /workspace/docs/design/apis/backend.yaml
- Modelos: /workspace/docs/design/backend_models.md
- Convenções de API: /workspace/docs/design/backend_api_conventions.md
- Segurança/RLS: /workspace/docs/design/backend_security_rls.md

Prioridade: Pedidos (criação, status/tracking e pagamento).

Referências oficiais (para consulta detalhada):
- AliExpress Open Platform: https://open.aliexpress.com/ (developer portal)
- Amazon PA-API 5.0: https://webservices.amazon.com/paapi5/documentation/
- Amazon SP-API: https://developer-docs.amazon.com/sp-api
- PayPal Orders v2 + Webhooks: https://developer.paypal.com/docs/api/orders/v2/ e https://developer.paypal.com/docs/api/webhooks/v1/

Observação importante (compliance):
- Amazon PA-API 5.0: apenas catálogo/afiliados (não cria pedidos como comprador).
- Amazon SP-API: orientado a vendedores (seller-centrico); não provê “comprar na Amazon” como buyer via API. Útil para sincronizar pedidos do seller e catálogo próprio.
- AliExpress: criação de pedidos via API pode exigir escopos específicos/parceria; confirmar no console do app. Para busca/consulta/track, usar endpoints/documentos oficiais do Open Platform.

---

## Suppliers (AliExpress/Amazon)

### AliExpress — visão geral
- Autenticação: OAuth 2.0 com app_key/app_secret; obter access_token e usá-lo nas chamadas. Segredos mantidos apenas nas envs das funções.
- Escopo: consulta de catálogo, detalhes de produtos/vendedores; tracking de pedidos. “Criar pedido” depende de escopo/contrato do app no Open Platform.
- Rate limits: variam por app/método (não públicos). Implementar backoff exponencial, retries com jitter, e circuit breaker.

Endpoints essenciais (nomenclatura genérica, ajustar aos nomes do Open Platform após onboarding):
- Listagem/Busca de produtos (catálogo)
  - GET https://api.aliexpress.com/v1/products/search
  - Query: keywords, category, ship_to, page, page_size
  - Headers: Authorization: Bearer ACCESS_TOKEN
- Criar pedido (quando habilitado)
  - POST https://api.aliexpress.com/v1/orders
  - Headers: Authorization: Bearer ACCESS_TOKEN; Idempotency-Key (nosso cabeçalho para deduplicação)
  - Body (exemplo harmonizado):
    {
      "buyer": { "name": "John Doe", "email": "john@example.com" },
      "shipping_address": {
        "country": "US", "region": "CA", "city": "San Jose",
        "postal_code": "95112", "address_line": "1 N 1st St"
      },
      "items": [
        { "supplier_product_id": "AE1234567-Black", "quantity": 2 }
      ],
      "payment_method": "card_on_file_or_partner", 
      "metadata": { "order_ref": "O-1001" }
    }
- Tracking/Status de pedido
  - GET https://api.aliexpress.com/v1/orders/{id}/tracking
  - Response (exemplo):
    {
      "order_id": "AE-ORDER-1001",
      "status": "shipped",
      "tracking_number": "AE-TRK-999",
      "carrier": "AliExpress Standard Shipping",
      "events": [
        { "ts": "2025-10-12T10:15:00Z", "status": "picked_up" },
        { "ts": "2025-10-13T08:00:00Z", "status": "in_transit" }
      ],
      "estimated_delivery_days": 9
    }

Mapeamento para nossos modelos (simplificado):
- products/store_products:
  - title ← AE.title
  - price_usd ← AE.sale_price (converter moeda se necessário)
  - supplier ← "AliExpress"
  - supplier_product_id ← AE.product_id ou SKU variação
  - shipping_sla_days ← AE.shipping.methods[].estimated_delivery_days
- orders/order_items:
  - supplier_order_ref ← AE.order_id (após criação)
  - tracking_id/carrier/shipping_method/eta_days ← tracking do AE

Idempotência e retentativas:
- Enviar header Idempotency-Key em POST criadores (catálogo/pedidos).
- Persistir chave e resposta em idempotency_keys (ver backend_models).
- Retries com jitter + limitação de tentativas. Em falhas 5xx/429, aplicar backoff.

---

### Amazon — visão geral
- PA-API 5.0 (catálogo/afiliados): SearchItems, GetItems. Não cria pedidos.
  - Autenticação: Access Key + Secret Key + Associate Tag; assinatura HMAC.
  - Endpoint (exemplo):
    POST https://webservices.amazon.com/paapi5/searchitems
    Body: { "Keywords": "wireless earbuds", "ItemCount": 10, "Resources": ["ItemInfo.Title", "Offers.Listings.Price", "Images.Primary.Medium"] }
- SP-API (vendedores): Orders API, Catalog, Feeds, Reports, Shipping.
  - Autenticação: LWA (Login with Amazon) + AWS Signature (IAM).
  - Uso na nossa arquitetura: consultar/sincronizar pedidos de uma conta seller própria (não “comprar como buyer”).
  - Rate limits: por recurso, com “restore rate”; tratar 429 com backoff.

Operações relevantes ao módulo Pedidos:
- Originação de pedido via Amazon: NÃO suportado como buyer. Se o merchant for um seller, podemos ler pedidos (Orders API) e atualizar tracking.
- Catálogo como fonte: PA-API 5.0 (para descoberta/benchmark de produtos). Mapeamento semelhante ao de AE para SupplierProduct (ASIN em provider_product_id, título, preço).

Mapeamento (simplificado):
- suppliers_products:
  - provider: "Amazon"
  - provider_product_id: ASIN
  - title: ItemInfo.Title.DisplayValue
  - price/currency: Offers.Listings.Price
  - images/stock (quando disponíveis)
- orders: apenas espelhar pedidos existentes do seller (SP-API Orders) se aplicável ao caso do cliente.

Idempotência/retries:
- SP-API possui limites e políticas próprias; aplicar backoff com jitter e observar restore rate divulgado por header/metadata.

---

## Payments (PayPal — Sandbox)

Fluxo principal (Orders v2):
1) Create Order (intent CAPTURE)
   - POST https://api-m.sandbox.paypal.com/v2/checkout/orders
   - Headers: Authorization: Bearer ACCESS_TOKEN; PayPal-Request-Id (idempotência), Prefer (return=minimal|representation)
   - Body (exemplo):
     {
       "intent": "CAPTURE",
       "purchase_units": [
         {
           "reference_id": "O-1001",
           "amount": { "currency_code": "USD", "value": "79.99" }
         }
       ]
     }
   - Response 201: { "id": "5O190127TN364715T", "status": "CREATED", "links": [ { "rel": "approve", "href": "..." } ] }

2) Approve (payer) — front-end no ambiente PayPal (sandbox).
3) Capture
   - POST https://api-m.sandbox.paypal.com/v2/checkout/orders/{id}/capture
   - Headers: Authorization: Bearer ACCESS_TOKEN; PayPal-Request-Id (idempotência)
   - Response 201: { "status": "COMPLETED", ... }

4) Refund (quando aplicável)
   - POST https://api-m.sandbox.paypal.com/v2/payments/captures/{capture_id}/refund
   - Headers: Authorization: Bearer ACCESS_TOKEN; PayPal-Request-Id
   - Body (opcional) com amount parcial.

Webhooks (proposto):
- Listener: /.netlify/functions/payments/webhooks/paypal
- Eventos relevantes: CHECKOUT.ORDER.APPROVED, PAYMENT.CAPTURE.COMPLETED, PAYMENT.CAPTURE.DENIED
- Validação: assinatura com headers do PayPal (transmission_id, timestamp, cert_url, auth_algo, transmission_sig) e verificação do corpo bruto.
- Reconciliação: gravar em payment_records e atualizar payment_intents/orders.

Variáveis de ambiente (sandbox):
- PAYPAL_CLIENT_ID
- PAYPAL_SECRET
- PAYPAL_API_BASE=https://api-m.sandbox.paypal.com

Mapeamento para nossos modelos:
- payment_intents:
  - provider: "paypal"
  - status: CREATED → COMPLETED (após capture)
  - amount/currency/customer_email/metadata conforme criação
- payment_records: cada webhook/evento e resposta de API
- orders: atualizar status para paid/processing quando pagamento for confirmado (COMPLETED).

---

## Contracts and Payloads (Harmonizados)

Funções (Netlify) conforme OpenAPI:
- Criar pedido interno
  - POST /.netlify/functions/orders?store_id={store_id}
  - Body (Order): { items, customer_name, customer_email, destination_country/region, totals_usd, currency, sla_days? }
  - Ações: persistir pedido; opcionalmente, criar pedido no fornecedor (AliExpress) se configurado; criar Payment Intent (PayPal) quando solicitado pelo front.
- Status de pedido interno
  - PUT /.netlify/functions/orders/{order_id}?store_id={store_id} — atualizar status; opcional tracking.
- Busca em fornecedor
  - GET /.netlify/functions/suppliers/{provider}/search?q=...&region=...
  - Response: SupplierProduct[]
- Criar pedido no fornecedor (quando aplicável)
  - POST /.netlify/functions/suppliers/{provider}/orders
  - Body: { store_id, order_id, items: [{ supplier_product_id, quantity }] }
  - Response: { supplier_order_id, status }
- Pagamentos (PayPal)
  - POST /.netlify/functions/payments/intents — criar intent/order no PayPal (retorna id e links)
  - POST /.netlify/functions/payments/webhooks/paypal — webhook receiver
  - GET /.netlify/functions/payments/intents?store_id=... — listar intents

Exemplo — POST /.netlify/functions/orders (criar pedido interno):
{
  "store_id": "1f6a6c8e-0b1e-4a7b-8c2e-123456789abc",
  "customer_email": "john@example.com",
  "customer_name": "John Doe",
  "destination_country": "US",
  "destination_region": "CA",
  "items": [
    { "product_id": "a1b2c3", "quantity": 1, "unit_price": 39.99 }
  ],
  "currency": "USD",
  "total_amount": 39.99,
  "sla_days": 7
}

Resposta (201):
{ "data": { "id": "O-1001", "status": "created" }, "meta": { "request_id": "..." } }

Exemplo — POST /.netlify/functions/suppliers/aliexpress/orders:
Headers: Authorization: Bearer supabase-user-jwt, Idempotency-Key: ${uuid}
Body:
{
  "store_id": "1f6a6c8e-0b1e-4a7b-8c2e-123456789abc",
  "order_id": "O-1001",
  "items": [{ "supplier_product_id": "AE1234567-Black", "quantity": 2 }]
}

Resposta (201):
{ "supplier_order_id": "AE-ORDER-1001", "status": "created" }

Exemplo — Pagamento PayPal (criar):
POST /.netlify/functions/payments/intents
Body:
{
  "store_id": "1f6a6c8e-0b1e-4a7b-8c2e-123456789abc",
  "provider": "paypal",
  "amount": 79.99,
  "currency": "USD",
  "customer_email": "john@example.com",
  "metadata": { "order_ref": "O-1001" }
}

Resposta (201):
{
  "id": "5O190127TN364715T",
  "status": "CREATED",
  "links": [{ "rel": "approve", "href": "https://www.sandbox.paypal.com/checkoutnow?token=..." }]
}

---

## Env Vars (Functions / Netlify)

- Supabase:
  - VITE_SUPABASE_URL
  - VITE_SUPABASE_ANON_KEY
- PayPal (sandbox):
  - PAYPAL_CLIENT_ID
  - PAYPAL_SECRET
  - PAYPAL_API_BASE (ex.: https://api-m.sandbox.paypal.com)
- Fornecedores (placeholders até credenciais reais):
  - SUPPLIERS_ALIEXPRESS_API_KEY (token/OAuth conforme Open Platform)
  - SUPPLIERS_AMAZON_API_KEY (PA-API) e/ou credenciais LWA/IAM (SP-API)
- Idempotência/Observabilidade:
  - (opcional) REQUEST_ID_SEED, LOG_LEVEL

As chaves devem residir apenas nas envs das functions; nunca no frontend.

---

## Rate Limiting & Idempotency

- Nossas functions:
  - Respeitam limites: leitura 60/min, escrita 30/min (headers X-RateLimit-*).
  - Idempotência:
    - Requerer header Idempotency-Key em POST criadores (orders, suppliers, payments).
    - Persistir em idempotency_keys com resposta/status_code.
    - Em replay válido, retornar resposta anterior com header Idempotent-Replay: true.
- Fornecedores:
  - Tratar 429/5xx com backoff exponencial e jitter.
  - Circuit breaker para falhas persistentes.
- PayPal:
  - Usar PayPal-Request-Id para idempotência em create/capture/refund.
  - Validar webhooks e garantir processamento idempotente (registrar event_id em payment_records).

---

## Security & RLS (Checklist)

Em todas as funções (/.netlify/functions/...):
- Autenticação:
  - Exigir Bearer JWT (Supabase) exceto health/webhooks.
  - Extrair user_id, tenant_id e roles do token (claims).
- Autorização/RLS:
  - Validar store_id do request e checar associação do usuário (user_roles/store_users).
  - Propagar token no Supabase Client (supabase.auth.setAuth(token)) para que RLS seja aplicado no banco.
  - Não usar service role em endpoints públicos.
- Sanitização/Validação:
  - Validar tipos/formatos (ex.: uuid, email, currency).
  - Limitar payload (<= 1MB).
  - Sanitizar strings e objetos (evitar injeções).
- Auditoria/Observabilidade:
  - Gerar X-Request-Id por request; logar ação com actor_id, store_id, resource, action, payload.
  - Persistir audit_logs em operações CRUD sensíveis.
- Webhooks:
  - Stripe/PayPal: validar assinaturas antes de tocar o banco; processar de forma idempotente.
- Segredos:
  - Manter envs apenas no lado das functions; nunca retornar em respostas.

---

## Matriz de Integração (Operação → Externo → Nossa Function → Modelo → Status/Erros)

- Criar pedido interno → (N/A externo) → POST /.netlify/functions/orders → orders/order_items → 201 created | 400 validação | 401/403 auth | 429 rate
- Buscar produto no fornecedor (AliExpress) → GET AE /products/search → GET /.netlify/functions/suppliers/aliexpress/search → suppliers_products → 200 ok | 401/403 | 429
- Criar pedido no fornecedor (AliExpress, se habilitado) → POST AE /orders → POST /.netlify/functions/suppliers/aliexpress/orders → orders.order_items.supplier_order_ref → 201 created | 409 idempotência | 429
- Tracking pedido fornecedor → GET AE /orders/{id}/tracking → GET /.netlify/functions/suppliers/aliexpress/tracking → orders (tracking_id/carrier/eta) → 200 ok | 404 not found
- Pagamento (PayPal) criar → POST PayPal /v2/checkout/orders → POST /.netlify/functions/payments/intents → payment_intents → 201 created | 400 | 401
- Pagamento (PayPal) capturar → POST PayPal /v2/checkout/orders/{id}/capture → POST /.netlify/functions/payments/capture (ou via webhook) → payment_intents/orders.status=paid → 200/201 ok | 409 duplicado
- Webhook PayPal → POST PayPal → POST /.netlify/functions/payments/webhooks/paypal → payment_records/payment_intents/orders → 200 received | 400 assinatura inválida

Notas:
- Amazon: sem criação de pedido como buyer. Usar PA-API para catálogo; SP-API somente se houver conta seller (consulta/sincronização).

---