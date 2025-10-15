# Integrações com Fornecedores — AliExpress e Amazon

Esta pesquisa consolida autenticação, endpoints principais (busca de produtos, criação de pedidos, tracking), limites de taxa, regiões/cobertura, requisitos de compliance, exemplos de requests/responses e links oficiais de referência, visando destravar a implementação do backend.

Atualização: Supabase habilitado (backoffice). Este documento foca nas integrações externas de fornecedores.

---

## 1) AliExpress Open Platform (AE)

- Portal oficial: consulte o Developer Center do AliExpress Open Platform.
  - Documentação e console: (ver links oficiais abaixo)

### Autenticação
- Modelo: OAuth 2.0 com appKey/appSecret emitidos no console de desenvolvedores.
- Fluxo:
  1. Registrar a aplicação para obter `app_key` e `app_secret`.
  2. Obter `access_token` via endpoint OAuth (authorization code).
  3. Usar `access_token` para assinar chamadas às APIs.
- Segurança: usar HTTPS; armazenar segredos em vault; renovar tokens conforme expiração.

### Endpoints principais (nomes e escopos comuns)
- Busca de produtos:
  - API de catálogo/produtos (consulta por palavra-chave, categoria, filtros).
  - Campos típicos: `product_id`, `title`, `sku_props`, `price`, `sale_price`, `currency`, `images`, `store_id`, `seller_id`, `shipping` (métodos, custo, SLA).
- Criação de pedidos:
  - API de pedidos do AE (criação, confirmação, pagamento — conforme o programa/escopo disponível para parceiros).
  - Campos: buyer info, shipping address, selected SKU, quantity, payment method (depende de arranjo comercial), `order_id`.
- Tracking/logística:
  - API para obter status de pedido, eventos de envio, `tracking_number`, `carrier`, `shipping_method`, `estimated_delivery_days`.
- Observação importante: o acesso a operações de “criar pedido” pode exigir acordo/escopo específico com AE e políticas comerciais. Muitas integrações expõem somente consulta de catálogo e detalhes de vendedores, sendo a execução de pedidos sujeita a compliance e parcerias.

### Limites de taxa (rate limits)
- O AE impõe limites de chamadas por app e/ou por método (variam por escopo e nível da conta). Planeje:
  - Backoff exponencial
  - Retries com jitter
  - Circuit-breaker em falhas persistentes

### Regiões suportadas e custos
- Cobertura global com variação por fornecedor/armazém.
- Custos e prazos de entrega variam por origem/destino, método e transportadora. Consulte campos de shipping do produto e regras logísticas por loja.

### Compliance (alto nível)
- Respeitar termos de uso do AE, políticas de scraping (evitar scraping não autorizado; preferir APIs oficiais).
- Proteção de dados pessoais (LGPD/GDPR conforme região).
- Política de pagamentos conforme acordo com fornecedores (cartão corporativo, transferência, etc., fora do escopo público em muitos casos).

### Exemplo — Busca de produtos (JSON fictício harmonizado)
Request (GET):
```
GET https://api.aliexpress.com/v1/products/search?keywords=wireless+earbuds&category=123&ship_to=US&page=1&page_size=20
Authorization: Bearer ACCESS_TOKEN
```
Response (200):
```json
{
  "page": 1,
  "page_size": 20,
  "total": 14523,
  "items": [
    {
      "product_id": "AE1234567",
      "title": "Wireless Earbuds X",
      "currency": "USD",
      "price": 24.99,
      "sale_price": 19.99,
      "images": ["https://.../img1.jpg"],
      "sku": [
        {"sku_id": "AE1234567-Black", "stock": 238, "price": 19.99}
      ],
      "shipping": {
        "methods": [
          {"carrier": "AliExpress Standard Shipping", "method": "Standard", "cost_usd": 2.50, "estimated_delivery_days": 8}
        ]
      },
      "seller_id": "SELLER001",
      "store_id": "STORE123"
    }
  ]
}
```

### Exemplo — Tracking de pedido (JSON fictício)
Request (GET):
```
GET https://api.aliexpress.com/v1/orders/AE-ORDER-1001/tracking
Authorization: Bearer ACCESS_TOKEN
```
Response (200):
```json
{
  "order_id": "AE-ORDER-1001",
  "status": "shipped",
  "tracking_number": "AE-TRK-999",
  "carrier": "AliExpress Standard Shipping",
  "events": [
    {"ts": "2025-10-12T10:15:00Z", "status": "picked_up"},
    {"ts": "2025-10-13T08:00:00Z", "status": "in_transit"}
  ],
  "estimated_delivery_days": 9
}
```

### Referências oficiais (links)
- Portal/AliExpress Open Platform: ver documentação de API, autenticação e métodos no Developer Center oficial.

---

## 2) Amazon

A Amazon possui dois conjuntos de APIs principais:
- PA-API 5.0 (Product Advertising API): consulta de catálogo/itens para afiliados.
- SP-API (Selling Partner API): operações de vendedores (pedidos, logística, catálogo), com LWA (Login with Amazon) e assinatura AWS.

### PA-API 5.0 — Busca de produtos
- Uso: obter detalhes de produtos para fins de publicidade/afiliados (não cria pedidos).
- Autenticação: Access Key + Secret Key (HMAC assinatura), Associate Tag.
- Endpoints típicos:
  - `SearchItems` (busca por palavra-chave, categoria)
  - `GetItems` (detalhe por ASIN)
- Campos-chave: `ASIN`, `Title`, `Offers`, `Prices`, `Images`, `BrowseNodeInfo`.
- Rate Limits: PA-API impõe cotas por associado; chamadas por segundo/minuto variam conforme conta e uso. Implementar retry/backoff.

Exemplo — SearchItems (simplificado):
Request (POST):
```
POST https://webservices.amazon.com/paapi5/searchitems
Content-Type: application/json
X-Amazon-PartnerTag: YOUR_ASSOCIATE_TAG
Authorization: (Assinatura HMAC)
```
Payload:
```json
{
  "Keywords": "wireless earbuds",
  "SearchIndex": "Electronics",
  "ItemCount": 10,
  "Resources": ["ItemInfo.Title", "Offers.Listings.Price", "Images.Primary.Medium"]
}
```
Response (200):
```json
{
  "SearchResult": {
    "Items": [
      {
        "ASIN": "B0ABCDEF12",
        "ItemInfo": { "Title": { "DisplayValue": "Wireless Earbuds Y" } },
        "Offers": { "Listings": [ { "Price": { "Amount": 29.99, "Currency": "USD" } } ] },
        "Images": { "Primary": { "Medium": { "URL": "https://..." } } }
      }
    ]
  }
}
```

### SP-API — Pedidos, tracking e catálogo (vendedores)
- Uso: operações de sellers (não para criar pedidos como comprador em amazon.com). Para dropshipping “comprar da Amazon” via API, não há suporte oficial; há restrições de políticas.
- Autenticação: LWA (Login with Amazon) + AWS Signature (IAM role/keys), refresh tokens.
- Escopos: variam por recurso (Orders, Catalog, Feeds, Shipping).
- Endpoints:
  - Orders API: listar/consultar pedidos do seller, status e fulfillment.
  - Feeds: enviar atualizações de catálogo/estoque.
  - Reports: relatórios.
  - Shipping: tarifas e etiquetas (dependente).
- Tracking: obter status/logística dos pedidos do seller.
- Compliance:
  - Respeitar NDA, termos de uso, PII handling, Data protection.
  - Sandbox disponível para testes.
- Limites de taxa: definidos por recurso, com “rate limiting” e “restore rates”.

Exemplo — Orders (consulta, simplificado):
```
GET https://sellingpartnerapi-na.amazon.com/orders/v0/orders?CreatedAfter=2025-09-01T00:00:00Z
Authorization: AWS4-HMAC-SHA256 + LWA access token
```
Response (200):
```json
{
  "payload": {
    "Orders": [
      { "AmazonOrderId": "123-1234567-1234567", "OrderStatus": "Shipped", "PurchaseDate": "2025-10-10T12:00:00Z" }
    ]
  }
}
```

### Observações/Gaps (importantes)
- PA-API não suporta criação de pedidos; apenas consulta de catálogo. Qualquer tentativa de “comprar da Amazon” programaticamente viola políticas.
- SP-API é para sellers (marketplaces), não para criar pedidos como comprador. Para nosso caso, Amazon serve como fonte de produto (PA-API) e benchmarking; execução de pedidos deve ser com fornecedores parceiros que permitam pedido via API.
- Requisitos de onboarding e credenciais são rigorosos (LWA, IAM, roles, app registration).

### Referências oficiais (links)
- PA-API 5.0 docs: https://webservices.amazon.com/paapi5/documentation/
- SP-API docs: https://developer-docs.amazon.com/sp-api

---