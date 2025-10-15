# PRD — Dropshipping 100% Autônomo (M1–M4 + Marketplace Multi-Loja)

1. Linguagem & Informações do Projeto
- Linguagem: Português (PT-BR)
- Programação (Frontend protótipo): Shadcn-ui, TypeScript e Tailwind CSS
- Nome do Projeto: dropshipping_autonomo
- Observação de plataforma: a implementação neste ambiente será um protótipo web apenas de frontend; os backends (Python/Java) e integrações ficam descritos no design e não serão implementados aqui. Persistência padrão em localStorage; Supabase opcional via botão (sem backends próprios).
- Moeda padrão: USD (Dólar)
- Escopo global: atender todos os países; coletar e exibir métricas de entrega por região/país (destination_country, destination_region, supplier_country, supplier_region, carrier, shipping_method, estimated_delivery_days)
- Regras de precificação: margem fixa de 5% sobre o preço do produto e 1% sobre a entrega/frete (configuráveis)
- IA multi-provedor: OpenAI (Assistants/Chat), Google Dialogflow e serviços auxiliares de imagem (ex.: remove.bg) com critérios de seleção e fallback
- Pagamentos a fornecedores (confirmados): 
  1) Cartão corporativo (Visa/Mastercard) com 3-D Secure
  2) Transferência bancária internacional (SWIFT)
  3) PayPal Business
  4) Alipay
  5) Wise Business
  6) Revolut Business
  7) Pix/transferência local via parceiro regional (opcional por país)
- Seleção de fornecedor: IA escolhe fornecedor global com melhor SLA para o destino, respeitando custos, margens e compliance
- LGPD/Segurança: minimizar dados, criptografia em trânsito/repouso, segredos em vault, rate limiting, bases legais para processamento internacional, compliance com gateways
- i18n (10 idiomas): en, zh-CN, es, hi, ar, pt-BR, bn, ru, ja, fr
- Supabase: opcional (habilitado pelo botão “Supabase” no canto superior direito); quando habilitado, usar schema com RLS por store/tenant para CRUD do protótipo.

2. Definição do Produto
2.1 Objetivos do Produto (3 metas claras)
- Objetivo 1: Identificar “produtos vencedores” com alta probabilidade de venda, considerando margens (5% produto + 1% entrega), concorrência e tendências globais
- Objetivo 2: Automatizar catálogo, precificação e publicação multilíngue, exibindo tempos de entrega por região e garantindo UX consistente em USD
- Objetivo 3: Orquestrar pedidos e atendimento com mínimo de intervenção humana, escolhendo fornecedores com melhor SLA e mantendo segurança, LGPD e observabilidade robusta

2.2 User Stories (3–6)
- Como lojista, quero que a IA recomende produtos vencedores com dados de vendas, tendência e tempos de entrega por região, para publicar rapidamente com risco menor
- Como gestor de operações, quero automatizar a criação de catálogo com títulos, descrições SEO e imagens aprimoradas, para reduzir tempo manual e erros
- Como orquestrador de pedidos, quero que o sistema selecione automaticamente o fornecedor com melhor SLA e custo, e processe pagamento ao fornecedor com reconciliação
- Como cliente final, quero consultar “Onde está meu pedido?” e ver o tempo de entrega estimado para minha região, para ter transparência e confiança
- Como administrador de marketplace, quero criar e gerenciar múltiplas lojas (multi-loja), com escopo de dados isolado por loja/tenant e i18n, para permitir que clientes vendam no site/app
- Como analista, quero KPIs de acurácia da prospecção, tempos de entrega por região, margens líquidas, taxa de fulfillment sem intervenção humana e métricas por loja, para otimizar o negócio

2.3 Análise Competitiva (5–7 produtos)
- DSers
  - Prós: integração forte com AliExpress; automação de pedidos; mapeamento de variantes
  - Contras: foco em um fornecedor; menor ênfase em IA avançada de prospecção; cobertura logística global limitada a parceiros
- Spocket
  - Prós: fornecedores (EUA/UE) com entregas rápidas; integração com Shopify/WooCommerce
  - Contras: custo por plano; catálogo menor em certas categorias; menos automação de pagamento a fornecedores
- CJ Dropshipping
  - Prós: fulfillment próprio; opções de branding; logística variada por região
  - Contras: curva de aprendizado; variação de SLA entre armazéns; compliance por país
- Zendrop
  - Prós: automação de pedidos; alguns fornecedores com faster shipping; interface amigável
  - Contras: menos foco em prospecção IA; cobertura regional variável; custos adicionais
- AutoDS
  - Prós: listagem automatizada; price monitoring; suporte multi-marketplace
  - Contras: dependência de marketplaces/fornecedores parceiros; IA limitada para “vencedores”; riscos de scraping/políticas
- AliDropship
  - Prós: foco AliExpress; custo fixo (plugin); automação básica
  - Contras: escopo restrito; menos recursos avançados de logística global e IA
- Nosso Produto (Dropshipping 100% Autônomo)
  - Prós: prospecção IA multi-sinal; seleção de fornecedor por SLA global; margens em USD; observabilidade e compliance; multi-loja com i18n
  - Contras: complexidade técnica; dependência de políticas de APIs/marketplaces; governança de dados e segurança robustas

2.4 Quadrante Competitivo (Mermaid)
```mermaid
quadrantChart
    title "Automação de Dropshipping vs Cobertura Global"
    x-axis "Baixa Automação" --> "Alta Automação"
    y-axis "Cobertura Regional" --> "Cobertura Global"
    quadrant-1 "Expandir automação"
    quadrant-2 "Promover capacidade global"
    quadrant-3 "Reavaliar proposta"
    quadrant-4 "Aperfeiçoar equilíbrio"
    "DSers": [0.55, 0.50]
    "Spocket": [0.50, 0.60]
    "CJ Dropshipping": [0.60, 0.65]
    "Zendrop": [0.58, 0.55]
    "AutoDS": [0.62, 0.58]
    "AliDropship": [0.40, 0.45]
    "Nosso Produto": [0.78, 0.82]
```

3. Personas
- Lojista/Founder D2C (decisor)
  - Necessidades: escalar catálogo que venda; reduzir risco de produtos ruins; controle de margens; visibilidade global de prazos de entrega
- Gestor de Operações/E-commerce Manager
  - Necessidades: automação de catálogo, precificação e pedidos; consolidação de integrações; reconciliação de pagamentos a fornecedores
- Analista de Dados/Growth
  - Necessidades: KPIs, dashboards por região e por loja, testes de preço/margem, precisão da prospecção
- Suporte/Atendente
  - Necessidades: status de pedidos, SLA por região, handoff humano em casos críticos
- Cliente Final
  - Necessidades: clareza de prazo de entrega local, status em tempo real, confiança
- Admin de Marketplace
  - Necessidades: onboarding de lojas, RLS por store/tenant, i18n, regras de margens e políticas por loja

4. Fluxos Principais
4.1 Módulo 1 — Cérebro (Prospecção IA)
- Coleta de dados (web scraping/integrações): AliExpress, Amazon, bibliotecas de anúncios (Facebook/TikTok), Google Trends, marketplaces
- Extração de sinais: sales_count, sales_velocity, rating, ad_engagement, trend_score, competitor_count, shipping SLA por região (estimated_delivery_days, carrier, shipping_method)
- Análise IA: scoring ponderado (tempo de entrega, margem alvo, custo, tendência, competição)
- Saída: lista de produtos aprovados, com links, preços (USD), imagens, fornecedores potenciais e métricas logísticas regionais
- Multi-loja: escopo de sinais e aprovados por store/tenant

4.2 Módulo 2 — Operário (Catálogo/Precificação)
- Conexão via API (Shopify/Nuvemshop)
- Enriquecimento IA: títulos/descrições SEO multilíngue (10 idiomas); tratamento de imagens
- Precificação automática: aplicar product_margin_pct=5 e delivery_margin_pct=1; exibir custos em USD
- Publicação: criar/atualizar listagens; armazenar tempos de entrega por região
- Multi-loja: CRUD de catálogo por loja (RLS)

4.3 Módulo 3 — Caixa (Pedidos/Pagamentos)
- Recebimento: checkout na plataforma (Stripe/Mercado Pago)
- Evento: webhook de pagamento aprovado
- Seleção do fornecedor: melhor SLA + custo; verificar métodos de pagamento disponíveis (7 métodos) e compliance/região
- Execução de pedido: enviar dados ao fornecedor; processar pagamento (simulado no protótipo); registrar auditoria e reconciliação
- Multi-loja: pedidos isolados por store/tenant

4.4 Módulo 4 — Rosto (Atendimento IA)
- Chatbot: integrado à loja; base de conhecimento com políticas, SLA, FAQ, dados de produtos
- Acesso aos pedidos: consulta status e prazo estimado por região
- Escalonamento: handoff para humano em casos de exceção
- i18n: suporte a 10 idiomas (detectar preferência do cliente e loja)

4.5 Módulo 5 — Marketplace Multi-Loja
- Onboarding de Loja: criar loja, escolher idioma padrão e moeda (USD), configurar margens e políticas
- Gestão: CRUD de produtos, pedidos, membros e políticas por loja
- Segurança: RLS por store/tenant; auditoria por ação e usuário

5. Definição de “Produto Vencedor” (Métricas & Critérios)
- Campos mínimos: source, product_id, title, price_usd, currency=USD, sales_count, sales_velocity, rating, ad_engagement, trend_score, margin_estimate (>=5% produto + 1% entrega), competitor_count, destination_country/region, supplier_country/region, carrier, shipping_method, estimated_delivery_days
- Critérios (MVP):
  - Vendas e tendência: sales_velocity acima de limiar (ex.: top 30% da categoria), trend_score >= 0.6
  - Qualidade: rating >= 4.0 com volume de avaliações mínimo
  - Competição: competitor_count moderado (ex.: abaixo de limiar por nicho)
  - Margens: capacidade de precificar com product_margin_pct=5 e delivery_margin_pct=1 mantendo preço competitivo
  - Logística: estimated_delivery_days alinhado à expectativa por região (ex.: top 30% mais rápido para destino)
- Aprovação automática (Must): produto só é “aprovado” se atender todos os critérios configuráveis e o score IA superar um threshold (ex.: 0.7)

6. Requisitos por Módulo
6.1 Módulo 1 — Cérebro (Prospecção IA)
- Funcionais
  - Must: coletar sinais de múltiplas fontes; normalizar em USD; escopo por loja
  - Must: calcular score ponderado com tempo de entrega, margem, custo, tendência, competição
  - Must: produzir lista de aprovados com campos logísticos regionais e fornecedores
  - Should: suportar filtros por destino (país/região) e categoria
  - Should: permitir ajuste de pesos de score por perfil de negócio/loja
  - May: explainability de aprovação
- Não Funcionais
  - Must: performance mínima para processar L lotes/dia
  - Must: tolerância a falhas (retries e DLQ no design); logs e métricas
  - Should: modularidade com IA multi-provedor e fallback

6.2 Módulo 2 — Operário (Catálogo/Precificação)
- Funcionais
  - Must: integrar com APIs de loja (Shopify/Nuvemshop) via OAuth; publicar listagens
  - Must: aplicar margens product_margin_pct=5 e delivery_margin_pct=1; exibir preços/custos em USD
  - Must: enriquecer com títulos/descrições SEO em até 10 idiomas; tratamento de imagens
  - Should: armazenar/exibir SLA por região na página do produto
  - May: SEO multilíngue completo (planejar i18n)
- Não Funcionais
  - Must: segurança de credenciais (vault)
  - Should: logs, métricas e tracing de publicação

6.3 Módulo 3 — Caixa (Pedidos/Pagamentos)
- Funcionais
  - Must: receber webhooks de gateways (Stripe/Mercado Pago)
  - Must: selecionar fornecedor com menor estimated_delivery_days mantendo margens e compliance
  - Must: suportar 7 métodos de pagamento a fornecedores (UI/stub no protótipo)
  - Should: auditoria e reconciliação de pagamentos; rate limiting
  - May: split settlement e conciliação por região
- Não Funcionais
  - Must: PCI compliance (não armazenar dados de cartão); usar gateways consolidados
  - Must: resiliente a falhas externas com retries e DLQ no design

6.4 Módulo 4 — Rosto (Atendimento IA)
- Funcionais
  - Must: responder “Onde está meu pedido?” com SLA estimado por região
  - Must: base de conhecimento com políticas; handoff humano em casos críticos
  - Should: adaptação de respostas ao SLA e idioma da loja/cliente
  - May: notificações proativas por atraso
- Não Funcionais
  - Must: privacidade e minimização de dados; criptografia
  - Should: monitoração de qualidade da resposta (CSAT/NPS)

6.5 Módulo 5 — Marketplace Multi-Loja
- Funcionais
  - Must: onboarding de lojas; CRUD de lojas, membros, produtos e pedidos por loja
  - Must: RLS por store/tenant (Supabase opcional)
  - Must: i18n (10 idiomas) e USD como padrão
  - Should: templates de políticas por região
- Não Funcionais
  - Must: isolamento lógico entre lojas; auditoria por ação

7. Segurança, LGPD & Observabilidade
- Segurança
  - Must: APIs REST/GraphQL seguras; OAuth2/API Keys; segredos em vault (AWS Secrets Manager ou similar)
  - Must: criptografia em trânsito (TLS) e em repouso
  - Must: rate limiting por IP/cliente; proteção contra abuso
  - Must: RLS por store/tenant (quando Supabase habilitado)
- LGPD/Compliance
  - Must: minimização e finalidade dos dados; retenção limitada
  - Must: bases legais para transferência internacional; DPA com provedores; registros de acesso
  - Must: PCI compliance via gateways; nunca armazenar cartões
- Observabilidade
  - Must: logs estruturados; métricas (latência, erro, throughput); tracing distribuído; alertas
  - Should: painéis por região e por loja com tempos de entrega e fulfillment

8. Escopo MVP e Fases
- MVP (P0)
  - Prospecção IA com score e critérios de aprovação (escopo por loja)
  - Catálogo com precificação automática (5% produto + 1% entrega) em USD e publicação básica
  - Pedidos com seleção de fornecedor (menor estimated_delivery_days + margem respeitada) e simulação de 7 métodos de pagamento (UI/stub)
  - Suporte com consulta de status e SLA por região; handoff humano
  - Marketplace Multi-Loja básico: criar e listar lojas; CRUD de produtos/pedidos por loja (UI/mock)
  - Segurança básica, LGPD e observabilidade mínima; Supabase opcional
- Fase 2 (P1)
  - Ajuste fino de pesos; explainability
  - SEO multilíngue; i18n completo
  - Reconciliação avançada; relatórios financeiros por região/loja
  - Dashboards de KPIs
- Fase 3 (P2)
  - Otimização de rotas/logística com predições de atraso
  - Experimentação de preço dinâmica
  - Expansão de fontes de sinais (marketplaces adicionais)

9. KPIs (com fórmulas/definições)
- Tempo de entrega médio por região = média(estimated_delivery_days por destination_region)
- Taxa de acerto na previsão de produto vencedor = aprovados que atingem meta de vendas / aprovados
- Margem líquida = (receita - custos (produto + frete + taxas)) / receita
- Taxa de fulfillment sem intervenção humana = pedidos finalizados automaticamente / pedidos totais
- Tempo de publicação = tempo desde aprovação até listagem ativa
- Precisão de SLA exibido vs real = |SLA estimado - SLA real| por região
- Métricas de Marketplace: número de lojas ativas, GMV por loja, tempo de onboarding de loja, CSAT por loja

10. Riscos & Mitigações
- Mudanças em políticas de APIs/marketplaces: adaptadores; monitorar termos; fallback
- Riscos de scraping/compliance regional: respeitar termos; priorizar APIs oficiais; anonimização
- Variabilidade de SLA/logística: múltiplos fornecedores; monitoramento; re-roteamento
- Segurança/privacidade: vaults, mínimo de dados, auditoria, controles de acesso e RLS
- Dependência de IA externa: multi-provedor; caching; circuit-breaker

11. Especificações Técnicas
11.1 Integrações
- Shopify/Nuvemshop (produtos/pedidos/webhooks, i18n e shipping rates)
- Gateways (Stripe/Mercado Pago) para eventos de pagamento
- Fornecedores/dropshipping (AliExpress/DSers etc.) — seleção global por SLA/custo
- IA multi-provedor (OpenAI/Dialogflow) e serviços de imagem
- Supabase opcional com RLS por loja

11.2 Pool de Requisitos (Prioridades)
- P0 (Must): prospecção IA, catálogo com precificação (5% + 1%), pedidos com seleção fornecedor e simulação pagamentos, suporte com SLA regional, marketplace multi-loja básico, segurança LGPD/observabilidade, USD padrão
- P1 (Should): i18n SEO, dashboards KPIs, reconciliação avançada, ajuste fino de score
- P2 (May): explainability IA, otimização de rotas, precificação dinâmica, novos marketplaces

11.3 Rascunho de UI (Protótipo Frontend)
- Páginas: Dashboard, Prospecção, Catálogo, Pedidos, Suporte, Configurações, Marketplace (lista de lojas, criação, dashboard por loja)
- Prospecção: tabela com colunas de logística (destination_country/region, carrier, shipping_method, estimated_delivery_days), filtros por região/destino e por loja
- Catálogo: preço USD; visualização de margens; SEO campos; filtro por loja
- Pedidos: SLA estimado por região/método; seleção automática de fornecedor; filtro por loja
- Suporte: bot “Onde está meu pedido?” com tempo estimado e região; placeholders de políticas
- Configurações: product_margin_pct=5 e delivery_margin_pct=1 (editáveis); lista de 7 métodos de pagamento (UI/stub); alternância Supabase opcional; seleção de idioma
- Marketplace: criar loja, listar lojas, acessar dashboard por loja (mock)

11.4 Questões em Aberto
- Limiares exatos de sales_velocity/trend_score por categoria/região (definir com dados históricos)
- Disponibilidade/robustez de APIs de fornecedores por regiões específicas
- Regras de compliance/tributação por país (desenhar guia operacional)
- Política de devolução padronizada global vs local por loja
- Estratégia de caching e atualização de sinais em alta escala

12. Restrições e Assunções
- Prototipagem apenas frontend; integração real com APIs externas é simulada
- Moeda USD como padrão; suportar normalização de outras moedas no backend futuro
- Pagamentos a fornecedores simulados; reconciliação real ficará para implementação backend
- Supabase opcional com RLS; quando desabilitado, usar localStorage