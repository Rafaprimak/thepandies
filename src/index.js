// Worker principal: /api/* vai para o backend, o resto é o site em public/
import * as status from "./api/status.js";
import * as vote from "./api/vote.js";
import * as admin from "./api/admin.js";
import { json } from "./server.js";

const ROTAS = {
  "GET /api/status": status.onRequestGet,
  "POST /api/vote": vote.onRequestPost,
  "POST /api/admin": admin.onRequestPost,
};

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname.startsWith("/api/")) {
      const rota = ROTAS[`${request.method} ${url.pathname}`];
      if (!rota) return json({ erro: "Rota não encontrada." }, 404);
      try {
        return await rota({ request, env });
      } catch (err) {
        console.error(err);
        return json({ erro: "Erro no servidor. Tente de novo." }, 500);
      }
    }
    return env.ASSETS.fetch(request);
  },
};
