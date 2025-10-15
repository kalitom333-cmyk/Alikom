# Segurança e RLS (Row-Level Security) no Supabase

Objetivo: definir políticas de acesso por tenant/store e por papel de usuário, garantindo que chamadas via Netlify Functions respeitem RLS usando o JWT do Supabase (sem service role em endpoints públicos).

## Princípios
- RLS habilitado em todas as tabelas de negócio (`products`, `orders`, etc.).
- Cada linha possui `tenant_id` e, quando aplicável, `store_id`.
- Autorização baseada em `user_roles` (mapeia usuários a stores e papéis).
- Netlify Functions propagam o token do usuário ao Supabase Client, evitando bypass de políticas.

## Papéis e permissões
- `owner`: total no tenant + todas as lojas desse tenant.
- `manager`: CRUD em lojas específicas.
- `staff`: leitura + criação/atualização limitada (ex.: não pode alterar preço acima de margem mínima; regra de negócio adicional pode ser checada na função).
- `viewer`: apenas leitura.

## Claims esperadas no JWT (Supabase)
- `sub`: `user_id`
- `email`
- `app_metadata.tenant_id`
- `app_metadata.store_roles`: array de `{store_id, role}`

## Tabela auxiliar: user_roles
- Garante controle de acesso dinâmico.
- Estrutura: `(user_id, tenant_id, store_id, role)`
- Índice único por `(user_id, tenant_id, store_id)`

## Políticas RLS (exemplos)

### products
```sql
ALTER TABLE products ENABLE ROW LEVEL SECURITY;

-- SELECT: usuário deve ter role em store correspondente
CREATE POLICY products_select
ON products FOR SELECT
USING (
  auth.uid() IS NOT NULL
  AND tenant_id = (current_setting('request.jwt.claims', true)::jsonb ->> 'app_metadata' ->> 'tenant_id')::uuid
  AND EXISTS (
    SELECT 1 FROM user_roles ur
    WHERE ur.user_id = auth.uid()
      AND ur.store_id = products.store_id
  )
);

-- INSERT: manager ou owner
CREATE POLICY products_insert
ON products FOR INSERT
WITH CHECK (
  auth.uid() IS NOT NULL
  AND tenant_id = (current_setting('request.jwt.claims', true)::jsonb ->> 'app_metadata' ->> 'tenant_id')::uuid
  AND EXISTS (
    SELECT 1 FROM user_roles ur
    WHERE ur.user_id = auth.uid()
      AND ur.store_id = products.store_id
      AND ur.role IN ('owner','manager')
  )
);

-- UPDATE: manager ou owner
CREATE POLICY products_update
ON products FOR UPDATE
USING (
  auth.uid() IS NOT NULL
  AND EXISTS (
    SELECT 1 FROM user_roles ur
    WHERE ur.user_id = auth.uid()
      AND ur.store_id = products.store_id
      AND ur.role IN ('owner','manager')
  )
)
WITH CHECK (TRUE);
```

### orders
```sql
ALTER TABLE orders ENABLE ROW LEVEL SECURITY;

CREATE POLICY orders_select
ON orders FOR SELECT
USING (
  auth.uid() IS NOT NULL
  AND EXISTS (
    SELECT 1 FROM user_roles ur
    WHERE ur.user_id = auth.uid()
      AND ur.store_id = orders.store_id
  )
);

CREATE POLICY orders_insert
ON orders FOR INSERT
WITH CHECK (
  auth.uid() IS NOT NULL
  AND EXISTS (
    SELECT 1 FROM user_roles ur
    WHERE ur.user_id = auth.uid()
      AND ur.store_id = orders.store_id
      AND ur.role IN ('owner','manager','staff')
  )
);

CREATE POLICY orders_update
ON orders FOR UPDATE
USING (
  auth.uid() IS NOT NULL
  AND EXISTS (
    SELECT 1 FROM user_roles ur
    WHERE ur.user_id = auth.uid()
      AND ur.store_id = orders.store_id
      AND ur.role IN ('owner','manager','staff')
  )
)
WITH CHECK (TRUE);
```

### payment_intents
```sql
ALTER TABLE payment_intents ENABLE ROW LEVEL SECURITY;

CREATE POLICY payment_intents_select
ON payment_intents FOR SELECT
USING (
  auth.uid() IS NOT NULL
  AND EXISTS (
    SELECT 1 FROM user_roles ur
    WHERE ur.user_id = auth.uid()
      AND ur.store_id = payment_intents.store_id
  )
);

CREATE POLICY payment_intents_insert
ON payment_intents FOR INSERT
WITH CHECK (
  auth.uid() IS NOT NULL
  AND EXISTS (
    SELECT 1 FROM user_roles ur
    WHERE ur.user_id = auth.uid()
      AND ur.store_id = payment_intents.store_id
      AND ur.role IN ('owner','manager','staff')
  )
);
```

### audit_logs e idempotency_keys
- `audit_logs`: somente `owner|manager` podem ler; todos os papéis que executam ação podem gravar via função com contexto do usuário.
- `idempotency_keys`: leitura e escrita restritas ao `store_id` do usuário; apenas criação.

## Função de checagem (opcional)
Criar função SQL `has_store_access(user_id uuid, store_id uuid, allowed_roles text[]) returns boolean` para reutilização em políticas.

## Requisitos nas Netlify Functions
- Extrair `store_id` da rota ou do corpo e verificar acesso via consulta em `user_roles`.
- Propagar o token do usuário nas chamadas do Supabase Client: `supabase.auth.setAuth(token)`.
- Não utilizar service role em endpoints públicos.
- Registar `audit_logs` por ação (actor_id = `auth.uid()`).

## Segurança de Segredos
- Armazenar segredos de fornecedores e pagamentos apenas em envs das Netlify Functions.
- Nunca retornar segredos ao cliente.
- Webhooks: validar assinatura e escopo antes de tocar o banco.

## Rate limits e DoS
- Aplicar limitações por IP na borda (Netlify) e por usuário por minuto.
- Responder 429 com cabeçalhos de reset.

## Conformidade e LGPD
- Minimizar dados pessoais; criptografar/hashear o que for sensível.
- Campos de endereço e email usados apenas para fulfillment; remover após janela legal quando possível.