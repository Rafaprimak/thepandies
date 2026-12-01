import { json, senhaOk, listarVotos, apurar } from "../../lib/server.js";

// POST /api/admin  { senha, acao: "login" | "listar" | "resultados" | "remover", ids? }
export async function onRequestPost({ request, env }) {
  let body;
  try {
    body = await request.json();
  } catch {
    return json({ erro: "Pedido inválido." }, 400);
  }

  if (!(await senhaOk(env, body?.senha))) {
    await new Promise((r) => setTimeout(r, 800)); // freia chute de senha
    return json({ erro: env.ADMIN_PASSWORD ? "Senha errada." : "Senha não configurada no Cloudflare (ADMIN_PASSWORD)." }, 401);
  }

  switch (body.acao) {
    case "login":
      return json({ ok: true });

    case "listar":
      return json({ votos: await listarVotos(env) });

    case "resultados":
      return json(apurar(await listarVotos(env)));

    case "remover": {
      const ids = Array.isArray(body.ids) ? body.ids.filter((x) => typeof x === "string").slice(0, 500) : [];
      if (!ids.length) return json({ erro: "Nenhum voto selecionado." }, 400);
      const removidos = (await Promise.all(ids.map((id) => env.VOTES.get("vote:" + id, "json")))).filter(Boolean);
      await Promise.all(removidos.map((v) => env.VOTES.delete("vote:" + v.id)));

      // libera o nome de quem ficou sem nenhum voto, para a pessoa certa poder votar
      const restantes = (await listarVotos(env)).filter((v) => !ids.includes(v.id));
      const aindaVotou = new Set(restantes.map((v) => v.eleitor));
      const liberados = [...new Set(removidos.map((v) => v.eleitor))].filter((n) => !aindaVotou.has(n));
      await Promise.all(liberados.map((n) => env.VOTES.delete("lock:" + n)));

      return json({ ok: true, removidos: removidos.length, liberados });
    }

    default:
      return json({ erro: "Ação desconhecida." }, 400);
  }
}
