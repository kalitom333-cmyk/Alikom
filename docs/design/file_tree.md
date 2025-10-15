# Estrutura de Pastas do Projeto – Dropshipping Autônomo (Multi-Loja & Supabase opcional)

Resumo: Projeto orientado a documentação e protótipos frontend. Backends descritos (FastAPI/SQLModel, Python) não são implementados aqui. Supabase é opcional (habilite pelo botão “Supabase” no canto superior direito). Quando habilitado, usar o schema com RLS por loja/tenant.

## 1) Documentação & Design
- /workspace/docs/design/
  - prd.md — PRD atualizado (10 idiomas, multi-loja, logística por destino, 7 métodos de pagamento, margens 5% + 1%, LGPD/segurança)
  - system_design.md — System Design com multi-tenancy (Tenant/Store), i18n, margens, Supabase opcional e eventos
  - supabase_schema.sql — Schema PostgreSQL para Supabase com RLS por store/tenant
  - apis/
    - marketplace.yaml — API de onboarding/gestão multi-loja (stores/members/products/orders)
    - product-prospector.yaml — Prospecção IA com logística global e escopo por loja
    - catalog-automation.yaml — Catálogo/precificação/publicação por loja
    - order-orchestrator.yaml — Webhooks, seleção fornecedor (SLA/margem), 7 pagamentos a fornecedor
    - support-bot.yaml — Chatbot (status/ETA) e KB por loja
  - diagrams/
    - context_marketplace.mmd — Contexto multi-loja com Supabase opcional
    - componentes_marketplace.mmd — Componentes (Marketplace, RBAC, CRUD por loja, RLS)
    - seq_onboarding_store.mmd — Sequência de onboarding de loja
    - seq_order_per_store.mmd — Sequência de pedido por loja (webhook → fornecedor → pagamento → fulfillment)
    - architect.plantuml — Arquitetura M1–M4, infra e integrações
    - class_diagram.plantuml — Modelo de dados e interfaces
    - sequence_diagram.plantuml — Fluxos principais (CRUD & init)
    - er_diagram.plantuml — Diagrama ER (PostgreSQL)
    - ui_navigation.plantuml — Navegação geral do protótipo
    - ui_navigation_marketplace.plantuml — Navegação Marketplace (multi-loja)

## 2) Protótipo Frontend
- /workspace/app/
  - README.md — instruções de uso e fluxos (a ser atualizado pelo Alex)
  - src/
    - i18n/ — JSONs de 10 idiomas com chaves de UI (a criar/copiar do shadcn-ui)
    - lib/
      - supabaseClient.ts — cliente Supabase opcional (a criar pelo Alex)
    - pages/ — páginas de Dashboard, Prospecção, Catálogo, Pedidos, Suporte, Configurações
    - pages/Marketplace/ — lista de lojas, criação, dashboard de loja, produtos, pedidos (a implementar)
  - public/mock/
    - product_signals.json — sinais sintéticos
    - orders.json — pedidos sintéticos
    - policies.json — políticas/FAQ (placeholders por região; atualizado)

- /workspace/shadcn-ui/
  - src/i18n/ — JSONs de i18n (10 idiomas) criados
  - public/mock/ — dados mock (product_signals.json, orders.json, policies.json)
  - src/components/ — componentes UI
  - src/pages/ — páginas do protótipo (scaffold existente)

Nota: i18n foi gerado em /workspace/shadcn-ui/src/i18n/*.json. Para consolidar, copiar/mover para /workspace/app/src/i18n conforme necessidade.

## 3) Dados & Amostras
- /workspace/data/samples/
  - stores_sample.json — 12 lojas sintéticas (multi-loja)
  - product_signals_sample.csv — dataset sintético (50 linhas) com:
    - USD, logística (carrier, shipping_method, estimated_delivery_days, shipping_cost_usd)
    - margens (product_margin_pct=5, delivery_margin_pct=1)
    - campos de loja (store_id, store_name)
    - cobertura por região (Americas, Europe, Asia, Africa, Oceania)

## 4) Observações Operacionais (Protótipo)
- Supabase: desabilitado por padrão. Para habilitar, clique no botão “Supabase” (canto superior direito) e use o schema em supabase_schema.sql com RLS por store/tenant.
- Persistência: quando Supabase não estiver habilitado, o protótipo usa localStorage para dados.
- Segurança: autenticação/autorizações reais não são implementadas no protótipo; são cobertas no design (Keycloak, RBAC, RLS).
- Pagamentos a fornecedores: 7 métodos simulados (UI/stub) no protótipo; reconciliação real é parte do backend futuro.

## 5) Próximos Passos (para Engenharia)
- Implementar páginas do Marketplace em /workspace/app (lista/criação/dashboard/produtos/pedidos) com i18n (10 idiomas).
- Implementar supabaseClient.ts (opcional) e fallback para localStorage.
- Conectar mocks (CSV/JSON) aos componentes de Prospecção/Catálogo/Pedidos com logística por destino (carrier/método/SLA).
- Completar Configurações (margens 5% + 1%, 7 métodos de pagamento, seleção de idioma).
- Integrar chatbot stub com policies.json e status de pedidos por loja.