-- Supabase Schema (PostgreSQL) – Multi-Loja com RLS (Atualizado)
-- Notas:
-- - Este schema é usado quando o usuário habilita Supabase (botão no canto superior direito).
-- - O frontend usa fallback localStorage quando Supabase está desabilitado.
-- - Colunas usadas diretamente pelo frontend estão comentadas com: -- [FE]

create extension if not exists pgcrypto;

-- Utilitários
create or replace function public.now_utc() returns timestamptz
language sql stable as $$ select now() at time zone 'utc' $$;

-- Checagem de associação do usuário à loja
create or replace function public.is_store_member(p_store_id uuid)
returns boolean
language sql stable
as $$
  select exists (
    select 1 from public.store_users su
    where su.store_id = p_store_id
      and su.user_id = auth.uid()
  );
$$;

-- ===========================================
-- Núcleo de Tenancy e Usuários
-- ===========================================
create table if not exists public.users (
  id uuid primary key,                                 -- [FE] mapeado a auth.users.id
  email text,                                          -- [FE] exibição/opcional
  name text,
  created_at timestamptz not null default public.now_utc()
);
comment on table public.users is 'Perfil de usuários, mapeado a auth.users (id deve coincidir).';

create table if not exists public.tenants (
  id uuid primary key default gen_random_uuid(),
  name text not null,                                  -- [FE] nome do tenant
  created_at timestamptz not null default public.now_utc()
);

create table if not exists public.stores (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid not null references public.tenants(id) on delete cascade,
  name text not null,                                  -- [FE]
  default_currency text not null default 'USD',        -- [FE]
  default_language text not null default 'pt-BR',      -- [FE]
  settings jsonb not null default '{}'::jsonb,         -- [FE]
  owner_user_id uuid not null,                         -- [FE] criador/owner (auth.users.id)
  created_at timestamptz not null default public.now_utc(),
  updated_at timestamptz not null default public.now_utc()
);
comment on column public.stores.default_currency is 'Moeda padrão (USD)';
comment on column public.stores.default_language is 'Idioma padrão (10 idiomas suportados no FE)';

create table if not exists public.store_users (
  id uuid primary key default gen_random_uuid(),
  store_id uuid not null references public.stores(id) on delete cascade,
  user_id uuid not null,                               -- auth.users.id
  role text not null check (role in ('owner','admin','editor','viewer')), -- [FE]
  created_at timestamptz not null default public.now_utc(),
  unique(store_id, user_id)
);

-- Trigger: após criar loja, adicionar owner no store_users
create or replace function public.add_owner_as_store_user()
returns trigger
language plpgsql
as $$
begin
  insert into public.store_users (store_id, user_id, role)
  values (new.id, new.owner_user_id, 'owner')
  on conflict do nothing;
  return new;
end;
$$;

drop trigger if exists trg_store_add_owner on public.stores;
create trigger trg_store_add_owner
after insert on public.stores
for each row execute procedure public.add_owner_as_store_user();

-- ===========================================
-- Regras de negócio: precificação e logística
-- ===========================================
create table if not exists public.pricing_rules (
  id uuid primary key default gen_random_uuid(),
  store_id uuid not null references public.stores(id) on delete cascade,
  currency text not null default 'USD',                -- [FE]
  product_margin_pct numeric not null default 5.0,     -- [FE]
  delivery_margin_pct numeric not null default 1.0,    -- [FE]
  valid_from timestamptz not null default public.now_utc(),
  valid_to timestamptz
);
comment on table public.pricing_rules is 'Regras de precificação por loja (margens padrão 5% + 1%).';

create table if not exists public.logistics (
  id uuid primary key default gen_random_uuid(),
  store_id uuid not null references public.stores(id) on delete cascade,
  destination_country text not null,                   -- [FE]
  destination_region text,                             -- [FE]
  supplier_country text,
  supplier_region text,
  carrier text,                                       -- [FE]
  shipping_method text,                               -- [FE]
  estimated_delivery_days int,                        -- [FE]
  shipping_cost_usd numeric,                          -- [FE]
  created_at timestamptz not null default public.now_utc()
);
comment on table public.logistics is 'Estimativas logísticas por destino (otimizadas por SLA).';

-- ===========================================
-- Catálogo e Listagens
-- ===========================================
create table if not exists public.products (
  id uuid primary key default gen_random_uuid(),
  title text not null,                                  -- [FE]
  description text,
  images jsonb not null default '[]'::jsonb
);
comment on table public.products is 'Catálogo mestre de produtos (não escopado por loja).';

create table if not exists public.store_products (
  id uuid primary key default gen_random_uuid(),
  store_id uuid not null references public.stores(id) on delete cascade,
  product_id uuid not null references public.products(id) on delete cascade,
  pricing_rule_id uuid references public.pricing_rules(id),
  logistics_id uuid references public.logistics(id),
  price_usd numeric not null,                           -- [FE]
  listing_status text not null default 'DRAFT',         -- [FE] DRAFT/PUBLISHED/FAILED
  created_at timestamptz not null default public.now_utc(),
  updated_at timestamptz not null default public.now_utc(),
  unique(store_id, product_id)
);

create table if not exists public.listings (
  id uuid primary key default gen_random_uuid(),
  store_product_id uuid not null references public.store_products(id) on delete cascade,
  platform text not null check (platform in ('shopify','nuvemshop')), -- [FE]
  external_listing_id text,                             -- [FE]
  status text not null default 'PUBLISHED',             -- [FE]
  created_at timestamptz not null default public.now_utc()
);

-- ===========================================
-- Pedidos
-- ===========================================
create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  store_id uuid not null references public.stores(id) on delete cascade,
  platform_origin text not null,                        -- [FE]
  customer_name text,
  customer_email text,
  destination_country text,                             -- [FE]
  destination_region text,                              -- [FE]
  totals_usd numeric,                                   -- [FE]
  status text not null default 'RECEIVED',              -- [FE]
  tracking_id text,                                     -- [FE]
  carrier text,                                         -- [FE]
  shipping_method text,                                 -- [FE]
  eta_days int,                                         -- [FE]
  created_at timestamptz not null default public.now_utc(),
  updated_at timestamptz not null default public.now_utc()
);

create table if not exists public.order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete cascade,
  store_product_id uuid not null references public.store_products(id),
  quantity int not null default 1,                      -- [FE]
  price_usd numeric not null                            -- [FE]
);

-- ===========================================
-- Conversas (Chatbot) e Políticas
-- ===========================================
create table if not exists public.conversations (
  id uuid primary key default gen_random_uuid(),
  store_id uuid not null references public.stores(id) on delete cascade,
  user_id uuid,                                         -- auth.users.id (opcional)
  language text,                                        -- [FE]
  last_message text,
  last_bot_reply text,
  handoff_required boolean not null default false,
  created_at timestamptz not null default public.now_utc()
);

create table if not exists public.policies (
  id uuid primary key default gen_random_uuid(),
  store_id uuid not null references public.stores(id) on delete cascade,
  key text not null,                                    -- [FE] ex: 'delivery_sla', 'return_policy'
  content jsonb not null,                               -- [FE]
  created_at timestamptz not null default public.now_utc(),
  unique(store_id, key)
);
comment on table public.policies is 'Políticas/FAQ por loja (carregadas pelo chatbot).';

-- ===========================================
-- Sinais/Candidatos (opcional no protótipo)
-- ===========================================
create table if not exists public.product_signals (
  id uuid primary key default gen_random_uuid(),
  store_id uuid references public.stores(id) on delete cascade,
  source text,
  product_id text,
  title text,
  price_usd numeric,
  currency_original text,
  sales_count int,
  sales_velocity numeric,
  rating numeric,
  ad_engagement numeric,
  trend_score numeric,
  competitor_count int,
  collected_at timestamptz,
  destination_country text,
  destination_region text,
  supplier_country text,
  supplier_region text,
  carrier text,
  shipping_method text,
  estimated_delivery_days int,
  shipping_cost_usd numeric,
  created_at timestamptz not null default public.now_utc()
);

-- ===========================================
-- RLS e Policies
-- ===========================================
alter table public.users enable row level security;
alter table public.tenants enable row level security;
alter table public.stores enable row level security;
alter table public.store_users enable row level security;
alter table public.pricing_rules enable row level security;
alter table public.logistics enable row level security;
alter table public.products enable row level security;         -- livre para leitura?
alter table public.store_products enable row level security;
alter table public.listings enable row level security;
alter table public.orders enable row level security;
alter table public.order_items enable row level security;
alter table public.conversations enable row level security;
alter table public.policies enable row level security;
alter table public.product_signals enable row level security;

-- Stores: owner pode ler/escrever; membros podem ler
create policy stores_select_member on public.stores
for select to authenticated
using ( exists (select 1 from public.store_users su where su.store_id = id and su.user_id = auth.uid()) or owner_user_id = auth.uid() );

create policy stores_insert_owner on public.stores
for insert to authenticated
with check ( owner_user_id = auth.uid() );

create policy stores_update_owner on public.stores
for update to authenticated
using ( owner_user_id = auth.uid() )
with check ( owner_user_id = auth.uid() );

-- store_users: admin/owner gerenciam; todos membros leem
create policy store_users_select_member on public.store_users
for select to authenticated
using ( is_store_member(store_id) );

create policy store_users_all_admin on public.store_users
for all to authenticated
using ( exists (select 1 from public.store_users su where su.store_id = store_id and su.user_id = auth.uid() and su.role in ('owner','admin')) )
with check ( exists (select 1 from public.store_users su where su.store_id = store_id and su.user_id = auth.uid() and su.role in ('owner','admin')) );

-- Políticas genéricas por store_id
do $$
declare
  tbl text;
begin
  for tbl in
    select unnest(array[
      'pricing_rules',
      'logistics',
      'store_products',
      'listings',
      'orders',
      'order_items',
      'conversations',
      'policies',
      'product_signals'
    ])
  loop
    execute format($f$
      create policy %I on public.%I for select to authenticated using (is_store_member(store_id));
    $f$, tbl || '_select_member', tbl);

    execute format($f$
      create policy %I on public.%I for insert to authenticated with check (is_store_member(store_id));
    $f$, tbl || '_insert_member', tbl);

    execute format($f$
      create policy %I on public.%I for update to authenticated using (is_store_member(store_id)) with check (is_store_member(store_id));
    $f$, tbl || '_update_member', tbl);
  end loop;
end $$;

-- products (mestre): leitura livre autenticada; restrições de escrita por admin global (opcional)
create policy products_select_any on public.products
for select to authenticated
using ( true );

-- ===========================================
-- Índices úteis
-- ===========================================
create index if not exists idx_stores_tenant on public.stores(tenant_id);
create index if not exists idx_store_users_store on public.store_users(store_id);
create index if not exists idx_pricing_rules_store on public.pricing_rules(store_id);
create index if not exists idx_logistics_store on public.logistics(store_id);
create index if not exists idx_store_products_store on public.store_products(store_id);
create index if not exists idx_listings_store_product on public.listings(store_product_id);
create index if not exists idx_orders_store on public.orders(store_id);
create index if not exists idx_order_items_order on public.order_items(order_id);