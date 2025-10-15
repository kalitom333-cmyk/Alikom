# Checklist de Publicação (Versão Oficial)

Este checklist orienta a ativação do app com Supabase, Apple Auth, GA4, acessibilidade e páginas legais.

## 1) Supabase (obrigatório para produção)
- No MGX, clique no botão “Supabase” (canto superior direito) para conectar o projeto (injeta NEXT_PUBLIC_SUPABASE_URL e NEXT_PUBLIC_SUPABASE_ANON_KEY).
- No Supabase Dashboard:
  - Habilite o provider Apple (Services ID, Team ID, Key ID, arquivo .p8).
  - Após publicar o app (ver seção 3), adicione o Redirect URL: https://SEU-LINK-PUBLICADO/auth/callback em Allowed Redirect URLs.
- Segurança (Supabase):
  - Verifique Row Level Security (RLS) nas tabelas — mantenha ON em produção e políticas apropriadas.
  - Cheque CORS e policies necessárias para APIs públicas.

## 2) GA4 (opcional, pode ativar após publicação)
- Inserir GA_MEASUREMENT_ID (formato G-XXXXXXX) em /workspace/app/.env.example:
  - NEXT_PUBLIC_GA_MEASUREMENT_ID=G-XXXXXXX
- O componente está em /workspace/app/src/lib/analytics.tsx.
  - Para ativar visualmente, inclua <Analytics /> no layout root (App.tsx ou src/app/layout.tsx).
- Teste com “Realtime” no GA4 para ver eventos após acessar o site publicado.

## 3) Publicar o App
- Abra o App Viewer.
- Clique em “Publish” (canto superior direito), ajuste o link se necessário e confirme.
- Copie o link gerado e teste publicamente.

## 4) Autenticação Apple
- Com Supabase conectado e provider configurado:
  - Acesse o link publicado e faça login com Apple.
  - Se houver erro de redirect, confirme que o Redirect URL no Supabase corresponde exatamente ao link publicado + /auth/callback.

## 5) Compliance (páginas legais)
- Páginas criadas (placeholders):
  - /workspace/app/src/pages/legal/privacy.tsx
  - /workspace/app/src/pages/legal/terms.tsx
- Opcional: adicionar links “Privacidade” e “Termos” no menu/rodapé.
- Quando tiver os dados da empresa (Razão social, ID/CNPJ, Endereço, País, Email), preencheremos os placeholders.

## 6) Acessibilidade e Performance
- Componente “SkipToContent” criado em /workspace/app/src/components/SkipToContent.tsx.
  - Inclua <SkipToContent /> no topo do layout root para navegação por teclado.
- Verifique contraste, labels e foco.
- Performance:
  - Habilitar lazy loading de imagens e prefetch básico onde aplicável.
  - Rodar Lighthouse para ver métricas após publicação.

## 7) Observabilidade e Logs
- Erros no console: validar e corrigir antes e depois da publicação.
- (Opcional) Integrar Sentry para captura de erros em produção.

## 8) SEO (opcional)
- Defina um domínio oficial.
- Adicionar metadata, sitemap.xml e robots.txt conforme o domínio.

## 9) Pós-publicação
- Testar fluxos principais (login, marketplace, i18n incluindo russo, páginas legais).
- Se aparecerem erros, use o “Bug Fix” do MGX (canto inferior esquerdo) ou me informe.
- Use “Share → Export” para baixar o código completo quando quiser.

Notas:
- Supabase precisa estar “ON” via botão na plataforma para o app usar o backend.
- Apple Auth já tem o botão em /workspace/app/src/features/auth/AppleSignInButton.tsx; podemos adicioná-lo na página de login.
- O app foi preparado com i18n para 10 idiomas; “ru” já foi adicionado em lojas Europe/Asia.
