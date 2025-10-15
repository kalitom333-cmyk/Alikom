# System Design – Dropshipping 100% Autônomo (M1–M4 + Marketplace Multi-Loja) – Atualizado

Estado do projeto: backend completo projetado; neste ambiente será implementado apenas um protótipo web (frontend). Serviços backend abaixo estão descritos para futura implementação (não serão codificados aqui).

Moeda e escopo: USD como moeda padrão. Escopo global, com coleta e uso de dados por país/região para estimativas de entrega e seleção de fornecedores.

Margens: PricingRule padrão — product_margin_pct=5 e delivery_margin_pct=1 (configuráveis).

i18n: 10 idiomas (en, zh-CN, es, hi, ar, pt-BR, bn, ru, ja, fr) via JSON no frontend:
- Arquivos: /workspace/app/src/i18n/*.json (placeholders)
- Seleção de idioma no frontend com persistência local (localStorage) e, quando habilitado, Supabase.

Supabase: opcional no protótipo (habilitado via botão “Supabase” no canto superior direito); quando habilitado, usar schema e RLS por store/tenant; fallback para localStorage quando desabilitado.

## 1) Abordagem de implementação
Arquitetura modular orientada a eventos e multi-tenancy:
- M1 Product Prospector Service (Python): coleta de sinais, análise IA e scoring de “produtos vencedores” com logística global, escopo por loja.
- M2 Catalog Automation Service (FastAPI + SQLModel): enriquecimento por IA (SEO multilíngue), precificação (5% + 1%), publicação (Shopify/Nuvemshop) por loja.
- M3 Order Orchestrator Service (FastAPI + SQLModel): webhooks de pedidos, seleção de fornecedor global (SLA/logística), 7 métodos de pagamento a fornecedor (simulados), fulfillment e reconciliação por loja.
- M4 Support Bot Service (FastAPI + Assistants/Dialogflow): chatbot com base de conhecimento, status do pedido e ETA por região, handoff humano; i18n 10 idiomas.
- M5 Marketplace Service (FastAPI + SQLModel): onboarding e gestão de lojas (tenants/stores), membros/usuários, políticas, catálogo e pedidos por loja.
- Infra compartilhada: Keycloak, Vault, RabbitMQ (DLQ), PostgreSQL, Redis, S3/MinIO, Observabilidade (OpenTelemetry/Prometheus/Grafana/Loki/Alertas).

## 2) Multi-tenancy & RBAC
- Entidades:
  - Tenant: organização raiz.
  - Store: loja pertencente a um tenant.
  - SellerUser: perfil de usuário (mapeado a auth.users no Supabase).
  - StoreUser: vínculo usuário↔loja com papel (owner, admin, editor, viewer).
- Escopo de dados:
  - Toda linha com store_id e tenant_id.
  - RLS: somente membros da store podem acessar; owners/admins podem gerenciar membros e políticas.
- Contexto de rota/cabeçalho:
  - Cabecalhos X-Tenant-Id e X-Store-Id ou paths /stores/{store_id}/...
  - No Supabase, auth.uid() + store_users direciona RLS.

## 3) Fluxos principais por loja
3.1 Onboarding de Loja
- Criar tenant/store, definir idioma padrão (um dos 10) e margens (5% + 1%).
- Adicionar membros (StoreUser) e políticas default (entrega/devolução).
- Quando Supabase habilitado, persistir via schema com RLS; senão, persistência local (localStorage).

3.2 Publicação de Produto por Loja
- Entrada: ProductCandidate (M1) por store.
- Passos:
  - Aplicar PricingRule (product_margin_pct=5, delivery_margin_pct=1).
  - Enriquecimento SEO multilíngue (10 idiomas, priorizando idioma da loja).
  - Registrar logística por destino do cliente (destination_country/region) e campos:
    - carrier, shipping_method, estimated_delivery_days, shipping_cost_usd.
  - Publicar via integrador (Shopify/Nuvemshop).
  - Atualizar status do listing e armazenar IDs externos (listings).

3.3 Pedido e Reconciliação por Loja
- Recebimento via webhook (Shopify/Nuvemshop).
- Seleção de fornecedor: minimizar estimated_delivery_days para o destino do cliente (destination_country/region), respeitando margens (5% + 1%) e restrições/região.
- Pagamento a fornecedor: escolher dentre 7 métodos confirmados:
  - CORPORATE_CARD_3DS, SWIFT, PAYPAL_BUSINESS, ALIPAY, WISE_BUSINESS, REVOLUT_BUSINESS, PIX_REGIONAL.
- Fulfillment e tracking (carrier, shipping_method, ETA).
- Reconciliação e auditoria por loja; idempotência e DLQ em falhas.

## 4) Logística por destino (otimização)
- Objetivo: minimizar ETA (estimated_delivery_days) para o destino do cliente mantendo margem desejada:
  - maximize margin_check_passed ∧ minimize ETA.
- Entradas:
  - destination_country/region, suppliers, shipping_method, carrier, shipping_cost_usd.
  - PricingRule: product_margin_pct=5, delivery_margin_pct=1.
- Saída:
  - SupplierSelection com estimated_delivery_days, shipping_cost_usd, total_cost_usd, payment_method_for_supplier, margin_check_passed.
- Persistência: tabela logistics (store_id, destino, carrier, shipping_method, estimated_delivery_days, shipping_cost_usd).

## 5) i18n no frontend (10 idiomas)
- Arquivos: /workspace/app/src/i18n/en.json, zh-CN.json, es.json, hi.json, ar.json, pt-BR.json, bn.json, ru.json, ja.json, fr.json.
- Chaves mínimas: common (save/cancel/edit/delete), pages (dashboard/prospeccao/catalogo/pedidos/suporte/configuracoes/marketplace/loja/produtos/pedidos_loja), fields (price_usd/shipping_method/carrier/estimated_delivery_days/margin_product_pct/margin_delivery_pct).

## 6) Supabase opcional e fallback
- Desabilitado por padrão; habilitar pelo botão “Supabase”.
- Quando habilitado: utilizar /workspace/docs/design/supabase_schema.sql com RLS por store/tenant; front usa supabaseClient e headers de escopo.
- Quando desabilitado: usar localStorage (adapters existentes no frontend).

## 7) Segurança, LGPD e compliance
- Autenticação: OAuth2/OIDC; no protótipo, Supabase Auth opcional.
- Autorização: RBAC via StoreUser; RLS no banco por store/tenant.
- Minimização de dados: armazenar apenas dados estritamente necessários (status, ETA, IDs externos, margens, logística).
- Auditoria: audit_events por store (criação/alteração de produtos, pedidos, políticas).
- Criptografia: TLS em trânsito, dados sensíveis cifrados em repouso.
- Rate limiting & Resiliência: via Redis e retries com DLQ.
- PCI: apenas gateways (Stripe/Mercado Pago) — não armazenar dados de cartão.

## 8) Observabilidade e eventos
- Logs estruturados, métricas por loja (latência/erro/throughput/ETA médio), tracing distribuído.
- Eventos (RabbitMQ): tenant.store.created, product.approved, catalog.product.published, order.webhook.received, order.fulfillment.requested/succeeded/failed, support.handoff.required.

## 9) Mapeamento de dados com o frontend (referências)
- i18n: arquivos JSON em /workspace/app/src/i18n.
- Políticas: /workspace/app/public/mock/policies.json (placeholders com SLA por região e devolução).
- Lojas: /workspace/data/samples/stores_sample.json (12 lojas).
- Sinais: /workspace/data/samples/product_signals_sample.csv (50 linhas; currency=USD; logística completa).