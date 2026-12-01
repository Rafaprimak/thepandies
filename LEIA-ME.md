# The Pandies 2026 — Panleaders Storm

## Rodar no seu PC
    npm install
    npm run dev          → abre em http://localhost:8788
Senha local: está em `.dev.vars` (teste123).

## Publicar no Cloudflare (uma vez só)
    npx wrangler login
    npx wrangler kv namespace create VOTES        → copie o "id" para o wrangler.toml
    npx wrangler pages project create pandies     → branch de produção: main
    npx wrangler pages secret put ADMIN_PASSWORD --project-name pandies   → digite a senha
    npm run deploy

Depois de mudar qualquer coisa: `npm run deploy` de novo.

## Onde mexer
- Perguntas e atletas: `public/config.js`
- Fotos: coloque em `public/assets/fotos/` e preencha `foto: "nome.jpg"` no config
- Música de abertura: salve como `public/assets/tema.mp3` (o botão de som aparece sozinho)

## Organização
Link "Área da organização" no rodapé (ou `/#organizacao`) → senha →
**Começar a cerimônia** (revelação) ou **Analisar respostas** (remover repetidos).
