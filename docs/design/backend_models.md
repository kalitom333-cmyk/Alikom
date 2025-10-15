# Modelos de Dados do Backend (Supabase + Netlify Functions)

Objetivo: descrever as entidades principais, campos, tipos, relacionamentos e índices. Alinhar com o schema em `/workspace/docs/design/supabase_schema.sql`.

## Convenções gerais
- IDs: `uuid` (v4) para entidades.
- Timestamps: `timestamptz` (`created_at`, `updated_at`).
- Multi-tenancy: todas as tabelas de negócio possuem `tenant_id` e `store_id` (quando aplicável).
- Auditoria: ações críticas registradas em `audit_logs`.

## Entidades

### tenants
- `id: uuid PK`
- `name: text`
- `status: text` (ex.: active, suspended)
- Índices: `idx_tenants_name`

### stores
- `id: uuid PK`
- `tenant_id: uuid FK -> tenants(id)`
- `name: text`
- `country: text`
- `region: text`
- `supported_languages: text[]`
- `currency: text` (default "USD")
- `created_at: timestamptz`
- Índices: `idx_stores_tenant_id`, `idx_stores_region`

### users (gerenciados por Supabase Auth)
- `id: uuid PK` (igual ao `auth.users.id`)
- `email: text`
- `created_at: timestamptz`

### user_roles
- `id: uuid PK`
- `user_id: uuid FK -> users(id)`
- `tenant_id: uuid FK -> tenants(id)`
- `store_id: uuid FK -> stores(id)`
- `role: text` (`owner|manager|staff|viewer`)
- Único: `(user_id, tenant_id, store_id)`
- Índices: `idx_user_roles_user`, `idx_user_roles_store`

### products
- `id: uuid PK`
- `tenant_id: uuid FK`
- `store_id: uuid FK`
- `sku: text`
- `title: text`
- `description: text`
- `price: numeric(12,2)`
- `cost: numeric(12,2)`
- `margin_pct: numeric(5,2)` (derivado)
- `supplier: text` (ex.: "AliExpress", "Amazon")
- `supplier_product_id: text`
- `status: text` (`active|inactive|archived`)
- `created_at: timestamptz`, `updated_at: timestamptz`
- Índices: `idx_products_store`, `idx_products_supplier_product`

### prospect_signals
- `id: uuid PK`
- `tenant_id: uuid`
- `store_id: uuid`
- `source: text` (marketplace/keyword)
- `region: text`
- `signal_score: numeric(5,2)` (0-100)
- `expected_margin_pct: numeric(5,2)`
- `logistics_score: numeric(5,2)`
- `raw: jsonb` (dados brutos)
- `created_at: timestamptz`
- Índices: `idx_prospect_store`, `idx_prospect_created_at`

### suppliers_products
- `id: uuid PK`
- `tenant_id: uuid`
- `store_id: uuid`
- `provider: text` (`AliExpress|Amazon`)
- `provider_product_id: text`
- `title: text`
- `price: numeric(12,2)`
- `currency: text`
- `shipping_sla_days: int`
- `stock: int`
- `raw: jsonb`
- Índices: `idx_suppliers_products_provider`, `idx_suppliers_products_store`

### orders
- `id: uuid PK`
- `tenant_id: uuid`
- `store_id: uuid`
- `status: text` (`created|paid|processing|shipped|delivered|cancelled|refunded`)
- `customer_email: text`
- `customer_name: text`
- `customer_address: jsonb` (street, city, zip, country)
- `total_amount: numeric(12,2)`
- `currency: text`
- `sla_days: int`
- `created_at: timestamptz`, `updated_at: timestamptz`
- Índices: `idx_orders_store`, `idx_orders_status`, `idx_orders_created_at`

### order_items
- `id: uuid PK`
- `order_id: uuid FK -> orders(id)`
- `product_id: uuid FK -> products(id)`
- `quantity: int`
- `unit_price: numeric(12,2)`
- `supplier_order_ref: text` (id do pedido no fornecedor, se houver)
- Índices: `idx_order_items_order_id`

### payment_intents
- `id: uuid PK`
- `tenant_id: uuid`
- `store_id: uuid`
- `provider: text` (`stripe|paypal`)
- `status: text` (`requires_payment_method|requires_confirmation|succeeded|failed|cancelled`)
- `amount: numeric(12,2)`
- `currency: text`
- `customer_email: text`
- `metadata: jsonb`
- `created_at: timestamptz`, `updated_at: timestamptz`
- Índices: `idx_payment_intents_store`, `idx_payment_intents_provider`

### payment_records
- `id: uuid PK`
- `intent_id: uuid FK -> payment_intents(id)`
- `event_type: text` (ex.: `payment_intent.succeeded`, `charge.failed`)
- `payload: jsonb`
- `created_at: timestamptz`
- Índices: `idx_payment_records_intent`

### audit_logs
- `id: uuid PK`
- `tenant_id: uuid`
- `store_id: uuid`
- `actor_id: uuid`
- `action: text` (`create|update|delete|read`)
- `resource: text` (ex.: `product`, `order`, `payment_intent`)
- `resource_id: uuid`
- `request_id: text`
- `payload: jsonb`
- `created_at: timestamptz`
- Índices: `idx_audit_logs_store`, `idx_audit_logs_resource`

### idempotency_keys
- `id: uuid PK`
- `tenant_id: uuid`
- `store_id: uuid`
- `key: text UNIQUE`
- `method: text`
- `path: text`
- `body_hash: text`
- `response: jsonb`
- `status_code: int`
- `created_at: timestamptz`
- Índices: `idx_idem_store`, `idx_idem_created_at`

## Relacionamentos principais
- `tenants` 1:N `stores`
- `stores` 1:N `products`, `orders`, `payment_intents`, `prospect_signals`, `suppliers_products`
- `orders` 1:N `order_items`
- `payment_intents` 1:N `payment_records`
- `users` 1:N `user_roles`
- `audit_logs` referencia qualquer `resource` por `resource_id`

## Notas de implementação
- Calcular `margin_pct` como (`price - cost`) / `price * 100` no backend ou via view/materialized view (opcional).
- `customer_address` usa ISO country codes e validação de formato por país.
- Campos `raw` permitem armazenar dados originais de fornecedores para auditoria e troubleshooting.