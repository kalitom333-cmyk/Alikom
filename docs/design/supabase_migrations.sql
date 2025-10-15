-- Migrations propostas (placeholder). Aplicar após revisão das políticas RLS em backend_security_rls.md
-- Exemplo: adicionar coluna 'tenant_id' se ausente, índices por store_id/tenant_id, e tabelas de auditoria/idempotência.

-- CREATE TABLE IF NOT EXISTS idempotency_keys (
--   id TEXT PRIMARY KEY,
--   created_at TIMESTAMPTZ DEFAULT NOW(),
--   scope TEXT,
--   actor TEXT,
--   request_hash TEXT
-- );

-- CREATE INDEX IF NOT EXISTS idx_products_store ON products(store_id);
-- CREATE INDEX IF NOT EXISTS idx_orders_store ON orders(store_id);