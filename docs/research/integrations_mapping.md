# Mapeamento de Integrações e Contratos de Facades

Este documento harmoniza nossos modelos de dados com atributos de fornecedores (AliExpress, Amazon) e gateways (Stripe, PayPal) e define contratos das facades em `/.netlify/functions/suppliers` e `/.netlify/functions/payments`.

---

## 1) Matriz de Mapeamento de Modelos

### Produto (interno)
Campos (internos):
- `source`: "aliexpress" | "amazon" | "other"
- `product_id`: ID do produto na fonte (AE: `product_id`; Amazon PA-API: `ASIN`)
- `title`: título
- `sku`: SKU selecionado (AE: `sku_id`; Amazon: variações do ASIN)
- `price_usd`: preço unitário (normalizado para USD)
- `currency`: "USD"
- `images`: lista de URLs
- `stock`: quantidade disponível (quando disponível)
- `shipping`: { `carrier`, `method`, `cost_usd`, `estimated_delivery_days` }

Mapeamento:
- AliExpress:
  - `product_id` ← AE `product_id`
  - `title` ← AE `title`
  - `sku` ← AE `sku_id` (variação)
  - `price_usd` ← AE `sale_price` (convertido para USD se necessário)
  - `images` ← AE `images[]`
  - `shipping` ← AE `shipping.methods[]` (carrier/method/cost/SLA)
- Amazon (PA-API):
  - `product_id` ← Amazon `ASIN`
  - `title` ← `ItemInfo.Title.DisplayValue`
  - `price_usd` ← `Offers.Listings.Price.Amount` (USD)
  - `images` ← `Images.Primary.Medium.URL`
  - `shipping` ← não padronizado na PA-API (usar estimativas ou campos adicionais quando disponíveis)

### Pedido (interno)
Campos:
- `order_id`: nosso ID
- `store_id`: loja/tenant
- `items`: [{ `product_id`, `sku`, `qty`, `unit_price_usd` }]
- `buyer`: { `name`, `email` }
- `shipping_address`: { `country`, `region`, `city`, `postal_code`, `address_line` }
- `supplier_selection`: { `supplier_name`, `carrier`, `shipping_method`, `estimated_delivery_days` }
- `status`: `pending` | `paid` | `processing` | `shipped` | `delivered` | `cancelled`
- `tracking`: { `tracking_number`, `carrier`, `events[]` }

Mapeamento:
- AliExpress:
  - Criação de pedido → AE `order.create` (campos do comprador/endereço/sku/qty conforme API/contrato)
  - Tracking → AE `order.tracking.get`
- Amazon (SP-API — sellers):
  - Consulta de pedidos do seller → Orders API (não cria pedidos como comprador)
  - Tracking → endpoints de fulfillment/shipping do seller

### Pagamento (interno)
Campos:
- `payment_id`: ID do gateway (Stripe `payment_intent.id`, PayPal `order.id`/`capture.id`)
- `gateway`: `stripe` | `paypal`
- `amount_usd`: número
- `currency`: "USD"
- `status`: `requires_payment_method` | `succeeded` | `COMPLETED` | etc.
- `webhook_raw`: conteúdo bruto para auditoria

Mapeamento:
- Stripe:
  - `payment_id` ← `payment_intent.id`
  - `status` ← `payment_intent.status`
- PayPal:
  - `payment_id` ← `order.id` ou `capture.id`
  - `status` ← `COMPLETED` etc.

---

## 2) Contratos de Facades

### Suppliers — `/.netlify/functions/suppliers` (harmonização)

Request (POST):
```json
{
  "provider": "aliexpress" | "amazon",
  "action": "search" | "get" | "order_create" | "order_tracking",
  "filters": {
    "keywords": "wireless earbuds",
    "category": "Electronics",
    "ship_to_country": "US",
    "page": 1,
    "page_size": 20
  },
  "product_id": "AE1234567 or ASIN"
}
```

Response (200) — `action=search`:
```json
{
  "page": 1,
  "page_size": 20,
  "total": 1000,
  "items": [
    {
      "source": "aliexpress",
      "product_id": "AE1234567",
      "title": "Wireless Earbuds X",
      "price_usd": 19.99,
      "images": ["https://..."],
      "shipping": {
        "methods": [
          {"carrier": "AliExpress Standard Shipping", "method": "Standard", "cost_usd": 2.5, "estimated_delivery_days": 8}
        ]
      }
    }
  ]
}
```

Response (200) — `action=order_create` (quando aplicável):
```json
{
  "order_id": "AE-ORDER-1001",
  "status": "created",
  "supplier": "aliexpress"
}
```

Response (200) — `action=order_tracking`:
```json
{
  "order_id": "AE-ORDER-1001",
  "status": "shipped",
  "tracking_number": "AE-TRK-999",
  "carrier": "AliExpress Standard Shipping",
  "events": [{"ts": "2025-10-12T10:15:00Z", "status": "picked_up"}],
  "estimated_delivery_days": 9
}
```

Observações:
- Para Amazon, restringir `action` a `search|get` via PA-API (sem `order_create`), por compliance.
- Respostas devem sempre incluir `source` e normalizar moeda em USD quando possível.

### Payments — `/.netlify/functions/payments` (harmonização)

Request (POST):
```json
{
  "gateway": "stripe" | "paypal",
  "action": "create_intent" | "create_order" | "capture" | "webhook",
  "amount": 4999,
  "currency": "USD",
  "order_ref": "ORDER-1001",
  "webhook_body": {}
}
```

Response (Stripe — `create_intent`):
```json
{
  "id": "pi_3Pxxxx",
  "client_secret": "pi_3Pxxxx_secret_abc",
  "status": "requires_payment_method",
  "amount": 4999,
  "currency": "usd"
}
```

Response (PayPal — `create_order`):
```json
{
  "id": "5O190127TN364715T",
  "status": "CREATED",
  "links": [{ "rel": "approve", "href": "https://www.paypal.com/checkoutnow?token=5O190127TN364715T" }]
}
```

Response (PayPal — `capture`):
```json
{
  "id": "5O190127TN364715T",
  "status": "COMPLETED"
}
```

Webhook (Stripe/PayPal):
- Receber payload bruto, validar assinatura/headers, traduzir para nossa estrutura interna e retornar `{ "received": true }`.
- Persistir evento em auditoria.

---

## 3) Considerações de Compliance e Limites

- AliExpress: acordos específicos para operações de pedido; respeitar rate limits; nunca usar scraping não autorizado.
- Amazon:
  - PA-API: apenas catálogo/afiliados; sem criação de pedidos.
  - SP-API: seller-centrico; onboarding rigoroso (LWA + AWS).
- Stripe: PCI compliance; não armazenar dados de cartão; validar webhooks.
- PayPal: validação de webhooks; sandbox para testes; idempotência com `PayPal-Request-Id`.

---

## 4) Gaps Identificados

- Amazon não permite criação de pedidos como comprador via PA-API/SP-API. A execução de pedidos deve ser com fornecedores que suportem pedido via API (ex.: AliExpress sob escopo apropriado) ou parceiros logísticos/fulfillment.
- AliExpress: detalhes exatos de endpoints de “order_create” e escopos podem variar com o contrato do app/parceria; requer acesso ao console e aprovação.
- Rate limits específicos (números exatos) dependem de nível da conta/registro; devem ser consultados após onboarding no console de cada plataforma.

---