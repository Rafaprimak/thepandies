import { json, sha, NOMES, IDS } from "../../lib/server.js";

// POST /api/vote  { eleitor, aparelho, respostas: { [idPergunta]: nomeAtleta } }
export async function onRequestPost({ request, env }) {
  let body;
  try {
    body = await request.json();
  } catch {
    return json({ erro: "Pedido inválido." }, 400);
  }

  const { eleitor, aparelho, respostas } = body || {};
  if (!NOMES.has(eleitor)) return json({ erro: "Quem está votando não está na lista." }, 400);
  if (typeof aparelho !== "string" || aparelho.length < 8 || aparelho.length > 64)
    return json({ erro: "Aparelho inválido." }, 400);
  if (!respostas || typeof respostas !== "object") return json({ erro: "Faltam as respostas." }, 400);

  const limpas = {};
  for (const id of IDS) {
    if (!NOMES.has(respostas[id])) return json({ erro: "Responda todas as categorias." }, 400);
    limpas[id] = respostas[id];
  }

  const trava = "lock:" + eleitor;
  if (await env.VOTES.get(trava))
    return json({ erro: `${eleitor} já votou. Se não foi você, avise a organização.` }, 409);

  const ip = request.headers.get("CF-Connecting-IP") || "";
  const cf = request.cf || {};
  const id = Date.now().toString(36) + "-" + crypto.randomUUID().slice(0, 8);
  const voto = {
    id,
    ts: Date.now(),
    eleitor,
    aparelho,
    rede: ip ? (await sha("pandies:" + ip)).slice(0, 10) : "",
    local: [cf.city, cf.region].filter(Boolean).join(", "),
    navegador: (request.headers.get("User-Agent") || "").slice(0, 200),
    respostas: limpas,
  };

  await env.VOTES.put("vote:" + id, JSON.stringify(voto));
  await env.VOTES.put(trava, id);
  return json({ ok: true });
}
