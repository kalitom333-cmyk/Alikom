# App (Vite React + shadcn-ui) — Backend via Netlify Functions (Supabase)

## Env Vars

Configure no Netlify (Site settings → Environment) e no Frontend:

- Functions (backend):
  - `VITE_SUPABASE_URL`
  - `VITE_SUPABASE_ANON_KEY`
- Frontend:
  - `VITE_SUPABASE_URL` (alias)
  - `VITE_SUPABASE_ANON_KEY` (alias)
  - (opcional) `NEXT_PUBLIC_SUPABASE_URL` / `NEXT_PUBLIC_SUPABASE_ANON_KEY`

Sem estas variáveis configuradas, as Functions retornarão `501 Not Implemented`.

## Netlify Config

- Base directory: `app`
- Publish directory: `dist`
- Functions directory: `netlify/functions`

Arquivo `/workspace/app/netlify.toml`:
```
[build]
  command = "pnpm run build"
  publish = "dist"

[[redirects]]
  from = "/*"
  to = "/index.html"
  status = 200

[functions]
  directory = "netlify/functions"
```

## Testar Endpoints

- Saúde: `/.netlify/functions/health` → 200
- Pedidos:
  - GET `/.netlify/functions/orders?store_id=STORE_ID` → 200 (Bearer obrigatório)
  - POST `/.netlify/functions/orders?store_id=STORE_ID` (Body: `{ store_id, product_id, quantity, status }`) → 201 (Idempotency-Key recomendado)
  - PATCH `/.netlify/functions/orders?id=ORDER_ID` (Body: `{ status }`) → 200
  - Sem Supabase configurado: `501 Not Implemented`
  - Sem Bearer válido: `401 Unauthorized`

## Token de Desenvolvimento (QA)

Enquanto OAuth real não estiver ativo, é possível armazenar um token JWT de desenvolvimento em `localStorage('supabase_jwt')` ou `window.__supabaseToken` para fins de QA. O frontend usa esse valor automaticamente nos headers (`Authorization: Bearer <token>`).

## Frontend /orders

A página `/orders` lista pedidos e cria novos via Functions:
- Estados de loading/erro/empty
- Toasts e i18n
- Cabeçalhos com Authorization quando token disponível

## Scripts

- `pnpm run dev` — desenvolvimento
- `pnpm run build` — build de produção
- `pnpm run lint` — lint
- `pnpm run test` — testes (Vitest, ambiente jsdom)
