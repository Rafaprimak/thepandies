// Utilidades compartilhadas pelas rotas em functions/api/
import { ATLETAS, PERGUNTAS } from "../public/config.js";

export const NOMES = new Set(ATLETAS.map((a) => a.nome));
export const IDS = PERGUNTAS.map((p) => p.id);

export function json(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" },
  });
}

export async function sha(texto) {
  const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(texto));
  return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, "0")).join("");
}

export async function senhaOk(env, senha) {
  if (!env.ADMIN_PASSWORD || typeof senha !== "string" || !senha) return false;
  // compara os hashes para não vazar tempo de comparação
  const [a, b] = await Promise.all([sha(senha), sha(env.ADMIN_PASSWORD)]);
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}

async function listarChaves(env, prefix) {
  const nomes = [];
  let cursor;
  do {
    const r = await env.VOTES.list({ prefix, cursor });
    nomes.push(...r.keys.map((k) => k.name));
    cursor = r.list_complete ? undefined : r.cursor;
  } while (cursor);
  return nomes;
}

export async function nomesQueVotaram(env) {
  return (await listarChaves(env, "lock:")).map((k) => k.slice(5));
}

export async function listarVotos(env) {
  const chaves = await listarChaves(env, "vote:");
  const votos = await Promise.all(chaves.map((k) => env.VOTES.get(k, "json")));
  return votos.filter(Boolean).sort((a, b) => a.ts - b.ts);
}

export function apurar(votos) {
  const ranking = {};
  for (const id of IDS) {
    const cont = {};
    for (const v of votos) {
      const n = v.respostas?.[id];
      if (n) cont[n] = (cont[n] || 0) + 1;
    }
    ranking[id] = Object.entries(cont)
      .map(([nome, votos]) => ({ nome, votos }))
      .sort((a, b) => b.votos - a.votos || a.nome.localeCompare(b.nome, "pt-BR"));
  }
  return { total: votos.length, ranking };
}
