# Deploy no Netlify (Vite SPA)

Projeto: /workspace/app (React + Vite + shadcn-ui)

## Pré-requisitos
- Código versionado em Git (GitHub/GitLab/Bitbucket).
- Supabase (opcional): credenciais do projeto (URL e ANON KEY) se desejar habilitar.
- Apple OAuth (opcional): configurar no Supabase com Redirect URL do domínio Netlify.

## Configuração de build
- Arquivo: `/workspace/app/netlify.toml`
  - build.command: `pnpm run build`
  - build.publish: `dist`
- SPA redirects: `/workspace/app/public/_redirects` com `/* /index.html 200`

## Passo a passo (Netlify)
1. Acesse Netlify e clique em “Add new site” → “Import from Git”.
2. Selecione seu repositório e branch (ex.: `main`).
3. Build settings:
   - Base directory: vazio
   - Build command: `pnpm run build` (ou `npm run build`)
   - Publish directory: `dist`
4. Variáveis de ambiente (Site settings → Environment):
   - `VITE_SUPABASE_URL`: URL do projeto Supabase
   - `VITE_SUPABASE_ANON_KEY`: Anon key do Supabase
   - `VITE_AUTH_PROVIDER_APPLE`: `true` (para habilitar Apple no frontend)
   - `VITE_GA_MEASUREMENT_ID`: seu GA4 ID (formato `G-XXXXXXX`)
5. Apple OAuth (Supabase):
   - Ative Apple como provedor e informe Redirect URL:
     - `https://SEU-DOMINIO-NETLIFY/auth/callback`
     - `https://SEU-DOMINIO-CUSTOM/auth/callback` (se aplicável)
   - Adicione os domínios na configuração de `Additional Redirect URLs` e `Authorized redirect URIs`.

## Verificações pós-deploy
- Acesse `/dashboard`, `/prospecting`, `/catalog`, `/orders`, `/support`, `/settings`, `/marketplace`, `/store/*`.
- Rotas `/auth/callback` e `/legal/*` serão servidas via SPA (index.html). Se precisar páginas dedicadas, crie-as no app.
- Confirme que datasets carregam normalmente de `/public/data/...` e policies de `/public/mock/policies.json`.
- Verifique o toggle Supabase no app (por padrão, desabilitado). Ao habilitar no ambiente real, garanta que as variáveis `VITE_SUPABASE_URL` e `VITE_SUPABASE_ANON_KEY` estejam definidas no Netlify.

## Notas
- Moeda padrão: USD.
- Margens padrão: produto 5% e entrega 1% (editáveis em Settings).
- Acessibilidade e compliance: configurar páginas legais e GA4 quando os dados estiverem disponíveis.
- Caso use `npm` no Netlify, troque o comando para `npm run build`.