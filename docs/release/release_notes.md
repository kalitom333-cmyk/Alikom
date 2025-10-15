# Notas de Release — App Shadcn-ui

Data: 2025-10-15
Responsável: Alex (@MGX)

## Resumo
- Projeto: Vite + React + TypeScript + Tailwind + shadcn-ui
- Status: Build de produção gerado com sucesso
- Artefatos: /workspace/uploads/workspace/app/dist

## Como publicar (MGX App Viewer)
1) Abra o App Viewer no MGX.
2) Clique no botão Publish (canto superior direito do viewer).
3) Confirme/edite o slug do link público e finalize.
4) Copie a URL gerada e cole abaixo (Public URL).

Public URL: PENDENTE — publique no App Viewer e me envie o link para eu atualizar este arquivo.

## Mudanças nesta release
- Instalação de dependências com pnpm.
- Lint executado (sem erros bloqueantes).
- Build de produção bem-sucedido.
- .env criado a partir de .env.example com placeholders seguros.
- Sem alterações de código-fonte nesta entrega.

## Observações de ambiente
- Node v20.11.0, pnpm 10.18.3, npm 10.2.4
- Para variáveis de ambiente em Vite, prefira prefixo VITE_.
- Supabase desativado; persistência não crítica deve operar em localStorage.

## Como validar localmente (opcional)
- cd /workspace/uploads/workspace/app
- pnpm preview
- Acesse a URL local exibida no terminal.
