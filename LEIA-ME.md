# The Pandies 2026 — Panleaders Storm

Site em Cloudflare Workers (site estático + API) com votos salvos em Cloudflare KV.

## Rodar no seu PC
    npm install
    npm run dev          → abre em http://localhost:8787
Senha local: crie um arquivo `.dev.vars` com `ADMIN_PASSWORD=suasenha`.

## Publicar
O repositório está ligado ao Cloudflare (Workers → thepandies). Cada push na `main` publica sozinho.
O banco de votos (KV) é criado automaticamente no primeiro deploy.

Senha da organização: no painel do Worker → Settings → Variables and Secrets →
Add → tipo **Secret**, nome `ADMIN_PASSWORD`.

## Onde mexer
- Perguntas e atletas: `public/config.js`
- Fotos: coloque em `public/assets/fotos/` e preencha `foto: "nome.jpg"` no config
- Música de abertura: salve como `public/assets/tema.mp3` (o botão de som aparece sozinho)

## Organização
Link "Área da organização" no rodapé (ou `/#organizacao`) → senha →
**Começar a cerimônia** (revelação) ou **Analisar respostas** (remover repetidos).

## Estrutura
- `public/` — o site (HTML, CSS, JS, imagens)
- `src/index.js` — Worker: manda `/api/*` para o backend e o resto para o site
- `src/api/` — votar, status e área da organização
