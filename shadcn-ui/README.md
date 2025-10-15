# Dropshipping 100% Autônomo — Protótipo Frontend (Atualizado)

Tecnologias: Shadcn-ui, React, TypeScript, Tailwind, Vite.

Onde está o código:
- /workspace/shadcn-ui (projeto principal — já rodando no App Viewer)
- /workspace/app (symlink para /workspace/shadcn-ui)
- Mocks: /workspace/shadcn-ui/public/mock/*.json

Novidades:
- i18n com 10 idiomas (en, zh-CN, es, hi, ar, pt-BR, bn, ru, ja, fr) e seletor no header.
- Supabase opcional (stub): src/lib/supabaseClient.ts — instruções para habilitar via botão “Supabase” no canto superior direito do MGX; fallback em localStorage.
- Marketplace: página com abas (Lojas, Criar Loja, Produtos, Pedidos). Criação de loja salva em localStorage.
- Páginas existentes ajustadas para i18n e mantidas com USD, margens padrão (5% produto, 1% entrega), logística por destino (carrier/método/SLA).
- Suporte: chatbot simulado permanece; políticas em public/mock/policies.json (placeholders até confirmação).

Como testar:
- Use a barra superior para navegar entre páginas (inclui Marketplace).
- Em Configurações, ajuste margens e idioma; verifique textos mudando (i18n) e preços refletindo as margens.
- Em Marketplace > Criar Loja, crie uma loja e confirme que aparece em Marketplace > Lojas.
- Prospecção / Pedidos: confira campos logísticos (carrier, shipping_method, ETA).
- Suporte: consulte por um ID de pedido (ex.: O-1001) para resposta simulada (status, região, ETA).

Persistência:
- Padrão: localStorage.
- Opcional: Supabase (UI/stub). Para ativar, clique no botão “Supabase” no topo direito da plataforma MGX e conecte seu projeto; este protótipo não executa chamadas reais.

Limitações:
- Sem backends Python/Java ou chamadas externas reais.
- i18n com textos base de UI; conteúdo de produtos/pedidos permanece em dados mock.