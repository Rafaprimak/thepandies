import { json, nomesQueVotaram } from "../../lib/server.js";

// GET /api/status → quem já votou (para bloquear o nome na tela "quem é você?")
export async function onRequestGet({ env }) {
  return json({ votaram: await nomesQueVotaram(env) });
}
