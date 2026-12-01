import { EDICAO, ATLETAS, PERGUNTAS } from "./config.js?v=8";

const $ = (s) => document.querySelector(s);
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
const guarda = (area) => ({
  get(k) { try { return window[area].getItem("pandies:" + k); } catch { return null; } },
  set(k, v) { try { window[area].setItem("pandies:" + k, v); } catch {} },
  del(k) { try { window[area].removeItem("pandies:" + k); } catch {} },
});
const local = guarda("localStorage");
const sessao = guarda("sessionStorage");

/* ---------------- atletas / avatar ---------------- */
const FOTO = Object.fromEntries(ATLETAS.map((a) => [a.nome, a.foto]));
const CORES = [["#e3192b", "#fff"], ["#c9ccd1", "#151515"], ["#f2c14e", "#2a1d02"], ["#f4f1ea", "#151515"], ["#7d0c16", "#fff"], ["#2b2b2e", "#fff"]];
function cor(txt) {
  let h = 7;
  for (const c of txt) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  return CORES[h % CORES.length];
}
function avatar(nome, cls = "") {
  const [c, t] = cor(nome);
  const f = FOTO[nome];
  const img = f ? `<img src="assets/fotos/${encodeURIComponent(f)}" alt="" onerror="this.remove()">` : "";
  return `<span class="av ${cls}" style="--c:${c};--t:${t}">${esc(nome[0].toUpperCase())}${img}</span>`;
}
// cartão de atleta: laço no topo, faixa do uniforme e medalha que cai quando é escolhido
function atleta(nome, { tag = "button", sel = false } = {}) {
  const attrs = tag === "button" ? ` type="button" data-nome="${esc(nome)}" aria-pressed="${sel}"` : "";
  return `<${tag} class="atleta${sel ? " sel" : ""}"${attrs}>
    <svg class="laco" aria-hidden="true"><use href="#laco"/></svg>
    <svg class="medalha" aria-hidden="true"><use href="#medalha"/></svg>
    <span class="foto">${avatar(nome, "q")}</span>
    <span class="nome">${esc(nome)}</span>
    <span class="time">${sel ? "Meu voto" : ""}</span>
  </${tag}>`;
}

/* ---------------- página inicial ---------------- */
const medalhaLi = (q) => `<li><svg aria-hidden="true"><use href="#medalha"/></svg><b>${esc(q.titulo)}</b></li>`;
const catLi = (q, i) => `<li><span class="c-n">${String(i + 1).padStart(2, "0")}</span><svg class="c-med" aria-hidden="true"><use href="#medalha"/></svg><b>${esc(q.titulo)}</b><p>${esc(q.frase)}</p></li>`;
const demais = PERGUNTAS.filter((q) => !q.palco);
$("#medalhas").innerHTML = demais.map(catLi).join("");
$("#n-demais").textContent = demais.length;
document.querySelectorAll(".n-cat").forEach((el) => (el.textContent = PERGUNTAS.length));
// botão fixo no celular: aparece quando o botão do topo já passou
const ctaFixo = $("#cta-fixo");
ctaFixo.querySelector("button").addEventListener("click", () => $("#comecar").click());
if ("IntersectionObserver" in window)
  new IntersectionObserver(([e]) => ctaFixo.classList.toggle("on", !e.isIntersecting && e.boundingClientRect.top < 0)).observe($("#comecar"));
$("#medalhas-palco").innerHTML = PERGUNTAS.filter((q) => q.palco).map(medalhaLi).join("");
$("#palco-bloco").hidden = !PERGUNTAS.some((q) => q.palco);
$("#n-cat").textContent = String(PERGUNTAS.length).padStart(2, "0");
$("#n-atl").textContent = String(ATLETAS.length).padStart(2, "0");

/* ---------------- navegação entre telas ---------------- */
function mostrar(id) {
  document.querySelectorAll(".view").forEach((v) => (v.hidden = v.id !== id));
  document.body.dataset.tela = id;
  window.scrollTo(0, 0);
}
document.addEventListener("click", (e) => {
  const b = e.target.closest("[data-ir]");
  if (b) mostrar(b.dataset.ir);
});

async function api(caminho, corpo) {
  const r = await fetch(caminho, corpo ? { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(corpo) } : {});
  let dados = {};
  try { dados = await r.json(); } catch {}
  if (!r.ok) throw Object.assign(new Error(dados.erro || "Não consegui falar com o servidor. Tente de novo."), { status: r.status });
  return dados;
}
function aviso(el, msg, ok = false) {
  el.textContent = msg || "";
  el.classList.toggle("ok", ok);
  el.hidden = !msg;
}

/* ---------------- música ---------------- */
const musica = $("#musica");
const som = $("#som");
musica.volume = 0.5;
musica.addEventListener("canplay", () => (som.hidden = false), { once: true });
musica.addEventListener("error", () => (som.hidden = true));
function tocar() { musica.play().then(() => som.classList.remove("off")).catch(() => som.classList.add("off")); }
som.addEventListener("click", () => (musica.paused ? tocar() : (musica.pause(), som.classList.add("off"))));
som.classList.add("off");

/* =================================================================
   VOTAÇÃO
   ================================================================= */
let aparelho = local.get("aparelho");
if (!aparelho) {
  aparelho = (crypto.randomUUID ? crypto.randomUUID() : Date.now().toString(36) + Math.random().toString(36).slice(2)).replace(/-/g, "");
  local.set("aparelho", aparelho);
}
const voto = { eleitor: "", respostas: {}, idx: 0, editando: false };

$("#comecar").addEventListener("click", async () => {
  if (musica.paused && !som.hidden) tocar();
  let ja = local.get("votou");
  // se a organização apagou o voto, o servidor libera o nome e o aparelho também
  if (ja) {
    try {
      const { votaram } = await api("/api/status");
      if (!votaram.includes(ja)) { local.del("votou"); ja = null; }
    } catch {}
  }
  if (ja) {
    $("#fim-titulo").textContent = `${ja}, você já votou!`;
    $("#fim-cat").textContent = `${PERGUNTAS.length}/${PERGUNTAS.length}`;
    return mostrar("v-fim");
  }
  abrirQuem();
});

async function abrirQuem() {
  mostrar("v-quem");
  const grade = $("#grade-quem");
  grade.innerHTML = ATLETAS.map((a) => atleta(a.nome)).join("");
  aviso($("#aviso-quem"), "");
  try {
    const { votaram } = await api("/api/status");
    for (const b of grade.querySelectorAll(".atleta")) {
      if (votaram.includes(b.dataset.nome)) {
        b.disabled = true;
        b.querySelector(".time").textContent = "Já votou";
      }
    }
  } catch {
    aviso($("#aviso-quem"), "Não consegui verificar quem já votou. Você ainda pode seguir.");
  }
}
$("#grade-quem").addEventListener("click", (e) => {
  const b = e.target.closest(".atleta");
  if (!b || b.disabled) return;
  voto.eleitor = b.dataset.nome;
  voto.respostas = {};
  voto.idx = 0;
  voto.editando = false;
  trocarPara(0);
});

/* Cortina entre categorias: sempre que muda de pergunta, cobre a tela com
   "Categoria X de 8 + nome", troca o conteúdo por baixo e descobre. */
let trocando = false;
function trocarPara(idx) {
  if (trocando) return;
  trocando = true;
  const q = PERGUNTAS[idx];
  const cortina = $("#troca");
  const abrePalco = q.palco && !PERGUNTAS[idx - 1]?.palco;
  $("#troca-n").textContent = q.palco
    ? `${abrePalco ? "Agora, o palco principal" : "Palco principal"} · ${idx + 1} de ${PERGUNTAS.length}`
    : `Categoria ${idx + 1} de ${PERGUNTAS.length}`;
  $("#troca-t").textContent = q.titulo;
  $("#troca-pips").innerHTML = PERGUNTAS.map((p, i) => `<i class="${i < idx ? "ok" : i === idx ? "agora" : ""}${p.palco ? " pp" : ""}"></i>`).join("");
  cortina.className = q.palco ? "troca ouro" : "troca";
  cortina.hidden = false;
  void cortina.offsetWidth;
  cortina.classList.add("entra");
  setTimeout(() => {
    voto.idx = idx;
    abrirPergunta("chega");
  }, 420);
  setTimeout(() => cortina.classList.add("sai"), 1250);
  setTimeout(() => { cortina.hidden = true; trocando = false; }, 1650);
}

function abrirPergunta(anima = "") {
  const q = PERGUNTAS[voto.idx];
  const escolhido = voto.respostas[q.id];
  $("#q-passo").textContent = `${voto.idx + 1} de ${PERGUNTAS.length}`;
  $(".barra-sumula").style.setProperty("--prog", `${((voto.idx + 1) / PERGUNTAS.length) * 100}%`);
  $("#q-eleitor").innerHTML = `Juiz(a): <b>${esc(voto.eleitor)}</b>`;
  desenharPips();
  $("#q-titulo").textContent = q.titulo;
  $("#q-frase").textContent = q.frase;
  $("#v-pergunta").classList.toggle("em-palco", !!q.palco);
  $("#v-pergunta .sobre").textContent = q.palco ? "Palco principal · O Pandie de" : "O Pandie de";
  $("#grade-q").innerHTML = ATLETAS.map((a) => atleta(a.nome, { sel: a.nome === escolhido })).join("");
  $("#grade-q").querySelectorAll(".atleta").forEach((c, i) => c.style.setProperty("--i", i));
  const corpo = $("#v-pergunta .q-corpo");
  corpo.classList.remove("chega", "volta");
  void corpo.offsetWidth;
  if (anima) corpo.classList.add(anima);
  atualizarRodapeVoto();
  mostrar("v-pergunta");
}
function atualizarRodapeVoto() {
  const escolhido = voto.respostas[PERGUNTAS[voto.idx].id];
  const ultimo = voto.idx === PERGUNTAS.length - 1;
  $("#q-meu").innerHTML = escolhido
    ? `${avatar(escolhido, "p")}<span>Seu voto<b>${esc(escolhido)}</b></span>`
    : `<span class="vazio">Toque em quem merece o Pandie</span>`;
  $("#q-prox").disabled = !escolhido;
  $("#q-prox").textContent = voto.editando ? "Voltar à súmula" : ultimo ? "Ver súmula" : "Próxima categoria";
}
function desenharPips() {
  $("#q-pips").innerHTML = PERGUNTAS.map(
    (q, i) => `<svg class="${voto.respostas[q.id] ? "ok" : ""}${i === voto.idx ? " agora" : ""}"><use href="#trofeu"/></svg>`
  ).join("");
}
$("#grade-q").addEventListener("click", (e) => {
  const b = e.target.closest(".atleta");
  if (!b) return;
  voto.respostas[PERGUNTAS[voto.idx].id] = b.dataset.nome;
  $("#grade-q").querySelectorAll(".atleta").forEach((c) => {
    c.classList.toggle("sel", c === b);
    c.setAttribute("aria-pressed", c === b);
    c.querySelector(".time").textContent = c === b ? "Meu voto" : "";
  });
  desenharPips();
  atualizarRodapeVoto();
  const bt = $("#q-prox");
  bt.classList.remove("pulsa");
  void bt.offsetWidth;
  bt.classList.add("pulsa");
});
$("#q-prox").addEventListener("click", () => {
  if (voto.editando || voto.idx >= PERGUNTAS.length - 1) return abrirRevisao();
  trocarPara(voto.idx + 1);
});
$("#q-voltar").addEventListener("click", () => {
  if (trocando) return;
  if (voto.editando) return abrirRevisao();
  if (voto.idx === 0) return abrirQuem();
  voto.idx--;
  abrirPergunta("volta");
});

function abrirRevisao() {
  voto.editando = false;
  $("#r-juiz").textContent = voto.eleitor;
  $("#r-ass").textContent = voto.eleitor;
  $("#lista-revisao").innerHTML = PERGUNTAS.map(
    (q, i) => `${q.palco && !PERGUNTAS[i - 1]?.palco ? `<li class="divisor">Palco principal</li>` : ""}<li${q.palco ? ' class="pp"' : ""}><button type="button" data-i="${i}"><span class="n">${i + 1}</span><span class="cat">${esc(q.titulo)}</span>${avatar(voto.respostas[q.id], "p")}<span class="esc">${esc(voto.respostas[q.id])}</span></button></li>`
  ).join("");
  aviso($("#aviso-envio"), "");
  $("#enviar").disabled = false;
  mostrar("v-revisao");
}
$("#lista-revisao").addEventListener("click", (e) => {
  const b = e.target.closest("button");
  if (!b) return;
  voto.idx = +b.dataset.i;
  voto.editando = true;
  abrirPergunta();
});

$("#enviar").addEventListener("click", async () => {
  const bt = $("#enviar");
  bt.disabled = true;
  bt.textContent = "Enviando…";
  try {
    await api("/api/vote", { eleitor: voto.eleitor, aparelho, respostas: voto.respostas });
    local.set("votou", voto.eleitor);
    $("#fim-titulo").textContent = `Rotina cravada, ${voto.eleitor}!`;
    $("#fim-cat").textContent = `${PERGUNTAS.length}/${PERGUNTAS.length}`;
    mostrar("v-fim");
  } catch (err) {
    aviso($("#aviso-envio"), err.message);
    bt.disabled = err.status === 409;
  } finally {
    bt.textContent = "Entregar a súmula";
  }
});

/* =================================================================
   ORGANIZAÇÃO
   ================================================================= */
let senha = sessao.get("senha") || "";

function rota() {
  if (location.hash === "#organizacao") {
    history.replaceState(null, "", location.pathname);
    senha ? mostrar("v-painel") : (mostrar("v-login"), setTimeout(() => $("#senha").focus(), 50));
  }
}
window.addEventListener("hashchange", rota);

$("#form-login").addEventListener("submit", async (e) => {
  e.preventDefault();
  const tentativa = $("#senha").value;
  aviso($("#aviso-login"), "");
  try {
    await api("/api/admin", { senha: tentativa, acao: "login" });
    senha = tentativa;
    sessao.set("senha", senha);
    $("#senha").value = "";
    mostrar("v-painel");
  } catch (err) {
    aviso($("#aviso-login"), err.message);
  }
});
$("#sair").addEventListener("click", () => {
  senha = "";
  sessao.del("senha");
  mostrar("v-inicio");
});
function admin(acao, extra = {}) {
  return api("/api/admin", { senha, acao, ...extra }).catch((err) => {
    if (err.status === 401) { senha = ""; sessao.del("senha"); mostrar("v-login"); }
    throw err;
  });
}

/* ---------------- análise de respostas ---------------- */
let votos = [];
const selecionados = new Set();

$("#abrir-admin").addEventListener("click", () => { mostrar("v-admin"); carregarVotos(); });
$("#atualizar").addEventListener("click", carregarVotos);
$("#so-suspeitos").addEventListener("change", desenharTabela);

async function carregarVotos() {
  aviso($("#aviso-admin"), "");
  $("#tabela").innerHTML = `<tbody><tr><td class="vazio">Carregando…</td></tr></tbody>`;
  try {
    votos = (await admin("listar")).votos;
    selecionados.clear();
    desenharTabela();
  } catch (err) {
    aviso($("#aviso-admin"), err.message);
  }
}

function analisar() {
  const conta = (campo) => votos.reduce((m, v) => (v[campo] && (m[v[campo]] = (m[v[campo]] || 0) + 1), m), {});
  const porNome = conta("eleitor"), porAparelho = conta("aparelho"), porRede = conta("rede");
  return votos.map((v) => {
    const flags = [];
    if (porNome[v.eleitor] > 1) flags.push(["t-nome", "nome repetido"]);
    if (porAparelho[v.aparelho] > 1) flags.push(["t-aparelho", "mesmo aparelho"]);
    if (v.rede && porRede[v.rede] > 1) flags.push(["t-rede", "mesma rede"]);
    // "suspeito" = nome repetido ou aparelho repetido (rede repetida sozinha é normal no ginásio)
    return { v, flags, suspeito: flags.some((f) => f[0] !== "t-rede") };
  });
}

function desenharTabela() {
  const linhas = analisar();
  const nomes = new Set(votos.map((v) => v.eleitor));
  const susp = linhas.filter((l) => l.suspeito).length;
  const faltam = ATLETAS.map((a) => a.nome).filter((n) => !nomes.has(n));

  $("#numeros").innerHTML = [
    [votos.length, "votos recebidos"],
    [nomes.size + " / " + ATLETAS.length, "atletas que votaram"],
    [susp, "votos suspeitos", susp ? "alerta" : ""],
  ].map(([n, t, c]) => `<div class="${c || ""}"><b>${esc(n)}</b><span>${t}</span></div>`).join("");
  $("#faltam").innerHTML = faltam.length ? `Faltam votar: <b>${faltam.map(esc).join(", ")}</b>` : "Todo mundo já votou.";

  const visiveis = $("#so-suspeitos").checked ? linhas.filter((l) => l.suspeito) : linhas;
  const cab = `<thead><tr><th></th><th>Quando</th><th>Quem votou</th><th>Alertas</th><th>Aparelho</th><th>Rede</th><th>Local</th>${PERGUNTAS.map((q) => `<th>${esc(q.titulo)}</th>`).join("")}</tr></thead>`;
  const hora = (ts) => new Date(ts).toLocaleString("pt-BR", { day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit", second: "2-digit" });
  const cod = (txt) => {
    if (!txt) return "—";
    const [c, t] = cor(txt);
    return `<span class="cod" style="background:${c};color:${t}">${esc(txt.slice(0, 6))}</span>`;
  };
  const corpo = visiveis.length
    ? visiveis.map(({ v, flags, suspeito }) => `<tr class="${suspeito ? "susp" : ""}" title="${esc(v.navegador || "")}">
        <td><input type="checkbox" data-id="${esc(v.id)}" ${selecionados.has(v.id) ? "checked" : ""} aria-label="Selecionar voto de ${esc(v.eleitor)}"></td>
        <td>${hora(v.ts)}</td>
        <td class="quem">${esc(v.eleitor)}</td>
        <td>${flags.map(([c, t]) => `<b class="tag ${c}">${t}</b>`).join("") || "—"}</td>
        <td>${cod(v.aparelho)}</td>
        <td>${cod(v.rede)}</td>
        <td>${esc(v.local || "—")}</td>
        ${PERGUNTAS.map((q) => `<td>${esc(v.respostas?.[q.id] || "—")}</td>`).join("")}
      </tr>`).join("")
    : `<tr><td class="vazio" colspan="${7 + PERGUNTAS.length}">${votos.length ? "Nenhum voto suspeito." : "Ainda não chegou nenhum voto."}</td></tr>`;
  $("#tabela").innerHTML = cab + `<tbody>${corpo}</tbody>`;
  $("#remover-sel").disabled = !selecionados.size;
  $("#remover-sel").textContent = selecionados.size ? `Remover selecionados (${selecionados.size})` : "Remover selecionados";
}

$("#tabela").addEventListener("change", (e) => {
  const c = e.target.closest("input[data-id]");
  if (!c) return;
  c.checked ? selecionados.add(c.dataset.id) : selecionados.delete(c.dataset.id);
  $("#remover-sel").disabled = !selecionados.size;
  $("#remover-sel").textContent = selecionados.size ? `Remover selecionados (${selecionados.size})` : "Remover selecionados";
});

async function remover(ids, pergunta) {
  if (!ids.length) return aviso($("#aviso-admin"), "Nada para remover.", true);
  if (!confirm(pergunta)) return;
  try {
    const r = await admin("remover", { ids });
    const lib = r.liberados.length ? ` Nome liberado para votar de novo: ${r.liberados.join(", ")}.` : "";
    votos = votos.filter((v) => !ids.includes(v.id));
    selecionados.clear();
    desenharTabela();
    aviso($("#aviso-admin"), `${r.removidos} voto(s) removido(s).${lib}`, true);
  } catch (err) {
    aviso($("#aviso-admin"), err.message);
  }
}
$("#remover-sel").addEventListener("click", () => remover([...selecionados], `Remover ${selecionados.size} voto(s)? Não dá para desfazer.`));
$("#dedup").addEventListener("click", () => {
  const visto = new Set();
  const extras = votos.filter((v) => (visto.has(v.eleitor) ? true : (visto.add(v.eleitor), false))).map((v) => v.id);
  remover(extras, `Remover ${extras.length} voto(s) repetido(s), mantendo o primeiro voto de cada pessoa?`);
});

/* =================================================================
   CERIMÔNIA — revelação estilo "retrospectiva"
   ================================================================= */
const show = $("#show"), palco = $("#palco");
let slides = [], atual = 0, timers = [];

$("#abrir-show").addEventListener("click", async () => {
  aviso($("#aviso-painel"), "");
  try {
    const res = await admin("resultados");
    if (!res.total) return aviso($("#aviso-painel"), "Ainda não tem nenhum voto para revelar.");
    montarSlides(res);
    show.hidden = false;
    document.documentElement.requestFullscreen?.().catch(() => {});
    if (!musica.paused) musica.volume = 0.25;
    ir(0);
  } catch (err) {
    aviso($("#aviso-painel"), err.message);
  }
});

function montarSlides({ total, ranking }) {
  const temas = ["t-red", "t-sangue", "t-gold", "t-ink"];
  const d = (i) => `style="--d:${(i * 0.18).toFixed(2)}s"`;
  slides = [
    { tema: "t-black", html: `<div class="slide">
        <img class="logo-s in" src="assets/logo.webp" alt="">
        <p class="k in" ${d(2)}>Senhoras e senhores, bem-vindos ao</p>
        <div class="placar in" ${d(3)}><div class="placar-tela"><span class="p-nome led">The Pandies</span></div></div>
        <p class="dica in" ${d(6)}>Toque, clique ou use a seta → para avançar</p></div>` },
    { tema: "t-red", contar: total, html: `<div class="slide">
        <p class="k in">Este ano</p>
        <div class="num in" ${d(1)} data-contar>0</div>
        <h2 class="in" ${d(2)}>${total === 1 ? "atleta votou" : "atletas votaram"}</h2>
        <p class="in" ${d(3)}>em ${PERGUNTAS.length} categorias. Agora é com vocês.</p></div>` },
  ];

  const resumo = [];
  PERGUNTAS.forEach((q, i) => {
    const r = ranking[q.id] || [];
    const tema = q.palco ? "t-gold" : temas[i % temas.length];
    resumo.push({ titulo: q.titulo, palco: !!q.palco, vencedores: r.length ? r.filter((x) => x.votos === r[0].votos).map((x) => x.nome) : [] });
    // abertura do palco principal: um slide só para criar o clima antes dos prêmios de posição
    if (q.palco && !PERGUNTAS[i - 1]?.palco) {
      const n = PERGUNTAS.filter((p) => p.palco).length;
      slides.push({ tema: "t-black", html: `<div class="slide">
        <p class="k in">E agora, o momento mais esperado da noite</p>
        <div class="placar in" ${d(2)}><div class="placar-tela"><span class="p-nome led">Palco principal</span></div></div>
        <p class="in" ${d(4)}>${n === 1 ? "O prêmio" : `Os ${n} prêmios`} de posição.</p></div>` });
    }
    slides.push({ tema, html: `<div class="slide">
        <p class="k in">${q.palco ? "Palco principal · " : ""}Categoria ${i + 1} de ${PERGUNTAS.length}</p>
        <svg class="tr in" ${d(1)} aria-hidden="true"><use href="#trofeu"/></svg>
        <h1 class="in" ${d(2)}>${esc(q.titulo)}</h1>
        <p class="in" ${d(3)}>${esc(q.frase)}</p>
        ${r.length ? "" : `<p class="in" ${d(4)}><b>Ninguém recebeu voto nessa categoria.</b></p>`}</div>` });
    if (!r.length) return;

    // pódio: até 3 lugares pelo número de votos (empate divide o mesmo degrau)
    const lugares = [];
    for (const x of r) {
      const ult = lugares[lugares.length - 1];
      if (ult && ult.votos === x.votos) ult.nomes.push(x.nome);
      else if (lugares.length < 3) lugares.push({ votos: x.votos, nomes: [x.nome] });
      else break;
    }
    const escala = (n) => (n === 1 ? 1 : n === 2 ? 0.7 : 0.52);
    const degrau = (l, i) => `<div class="deg p${i + 1}" style="--k:${escala(l.nomes.length)}">
          <div class="deg-gente">${l.nomes.map((nome) => i === 0
            ? `<span class="ganhador">${avatar(nome)}<svg aria-hidden="true"><use href="#medalha"/></svg></span>`
            : avatar(nome)).join("")}</div>
          <b class="deg-nome">${l.nomes.map(esc).join(" e ")}</b>
          <small class="deg-v">${l.votos} ${l.votos === 1 ? "voto" : "votos"}${i === 0 ? ` · ${Math.round((l.votos / total) * 100)}%` : ""}</small>
          <div class="bloco"><span>${i + 1}</span></div>
        </div>`;
    slides.push({ tema: "t-black", suspense: true, lugares: lugares.length, html: `<div class="slide suspense">
        <div class="antes slide">
          <p class="k in">E o Pandie de</p>
          <h2 class="in" ${d(1)}>${esc(q.titulo)}</h2>
          <p class="k in" ${d(2)}>vai para…</p>
          <div class="pontos"><i></i><i></i><i></i></div>
        </div>
        <div class="vence">
          <p class="k">Pandie de</p>
          <h2 class="vence-t">${esc(q.titulo)}</h2>
          ${lugares[0].nomes.length > 1 ? `<p class="empate">Empate no topo!</p>` : ""}
          <div class="podio">${lugares.map(degrau).join("")}</div>
        </div></div>` });
  });

  const itemResumo = (x, j) => `<li class="in" ${d(j * 0.5 + 2)}>
        <span class="r-av">${x.vencedores.map((nome) => avatar(nome, "p")).join("")}</span>
        <span class="r-txt"><small>${esc(x.titulo)}</small><b>${x.vencedores.length ? x.vencedores.map(esc).join(" e ") : "Sem votos"}</b></span>
      </li>`;
  const doPalco = resumo.filter((x) => x.palco), demais = resumo.filter((x) => !x.palco);
  slides.push({ tema: "t-black", html: `<div class="slide final">
      <h1 class="in">Os Pandies de ${EDICAO}</h1>
      ${doPalco.length ? `<p class="r-grupo in" ${d(1)}>Palco principal</p><ol class="resumo resumo-palco">${doPalco.map(itemResumo).join("")}</ol>` : ""}
      <ol class="resumo">${demais.map((x, j) => itemResumo(x, j + doPalco.length)).join("")}</ol></div>` });

  // despedida: polaroid do time + recado
  slides.push({ tema: "t-black", festa: true, html: `<div class="slide adeus">
      <div class="coracoes" aria-hidden="true">${Array.from({ length: 16 }, (_, i) => `<i style="--x:${(i * 37) % 100}%;--t:${7 + (i % 5)}s;--a:${((i * 0.9) % 7).toFixed(1)}s;--s:${0.6 + (i % 4) * 0.25}">♥</i>`).join("")}</div>
      <figure class="polaroid in" ${d(1)}>
        <img src="assets/time.jpg" alt="Time Panleaders reunido com as medalhas">
        <figcaption>nossa família ♥ ${EDICAO}</figcaption>
      </figure>
      <h1 class="in" ${d(4)}>Obrigado pelo ano de <span class="ano">${EDICAO}</span></h1>
      <p class="fofo in" ${d(6)}>No cheer ninguém voa sozinho, e esse ano provou isso. Obrigado por cada treino, cada queda segurada e cada 5, 6, 7, 8 juntos.</p>
      <p class="assina in" ${d(9)}>com carinho, Panleaders ♥</p>
    </div>` });

  $("#segs").innerHTML = slides.map(() => "<i></i>").join("");
}

function ir(n) {
  if (n < 0 || n >= slides.length) return;
  timers.forEach(clearTimeout);
  timers = [];
  pararRufar();
  atual = n;
  const s = slides[n];
  palco.className = "palco " + s.tema;
  palco.innerHTML = s.html;
  $("#segs").querySelectorAll("i").forEach((el, i) => el.classList.toggle("on", i <= n));
  $("#s-pos").textContent = `${n + 1} / ${slides.length}`;

  if (s.contar) {
    const el = palco.querySelector("[data-contar]");
    const t0 = performance.now();
    const passo = (t) => {
      if (atual !== n) return;
      const p = Math.min(1, (t - t0) / 1400);
      el.textContent = Math.round(s.contar * (1 - (1 - p) ** 3));
      if (p < 1) requestAnimationFrame(passo);
    };
    timers.push(setTimeout(() => requestAnimationFrame(passo), 250));
  }
  if (s.festa) timers.push(setTimeout(confete, 1100));
  if (s.suspense) {
    s.revelado ? revelar(false) : (rufar(1.6), timers.push(setTimeout(() => revelar(true), 1700)));
  }
}
function revelar(festa) {
  const s = slides[atual];
  s.revelado = true;
  palco.className = "palco t-black";
  const sus = palco.querySelector(".suspense");
  sus.classList.add("revelado");
  // voltando para um slide já revelado: mostra o pódio inteiro de uma vez
  sus.classList.toggle("ja", !festa);
  if (!festa) return;
  // 3º, 2º e por fim o 1º (mesmos tempos do CSS: .p3 .2s, .p2 1s, .p1 1.9s)
  if (s.lugares >= 3) timers.push(setTimeout(() => bumbo(), 200));
  if (s.lugares >= 2) timers.push(setTimeout(() => bumbo(), 1000));
  timers.push(setTimeout(() => { prato(); confete(); }, 1900));
}
function avancar() {
  const s = slides[atual];
  // se ainda está no rufar, o clique revela na hora
  if (s.suspense && !s.revelado) { timers.forEach(clearTimeout); pararRufar(); return revelar(true); }
  ir(atual + 1);
}
function fecharShow() {
  timers.forEach(clearTimeout);
  pararRufar();
  show.hidden = true;
  musica.volume = 0.5;
  if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
}

palco.addEventListener("click", (e) => (e.clientX < window.innerWidth / 3 ? ir(atual - 1) : avancar()));
$("#s-prox").addEventListener("click", avancar);
$("#s-ant").addEventListener("click", () => ir(atual - 1));
$("#s-sair").addEventListener("click", fecharShow);
document.addEventListener("keydown", (e) => {
  if (show.hidden) return;
  if (["ArrowRight", " ", "Enter", "PageDown"].includes(e.key)) { e.preventDefault(); avancar(); }
  else if (["ArrowLeft", "PageUp"].includes(e.key)) { e.preventDefault(); ir(atual - 1); }
  else if (e.key === "Escape") fecharShow();
});

/* ---------------- efeitos sonoros (gerados, sem arquivo) ---------------- */
let ac, fontes = [];
function audio() {
  try {
    ac ||= new (window.AudioContext || window.webkitAudioContext)();
    if (ac.state === "suspended") ac.resume();
    return ac;
  } catch { return null; }
}
function ruido(c, seg) {
  const b = c.createBuffer(1, Math.ceil(c.sampleRate * seg), c.sampleRate);
  const d = b.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  return b;
}
function rufar(seg) {
  const c = audio();
  if (!c) return;
  const buf = ruido(c, 0.09);
  const filtro = c.createBiquadFilter();
  filtro.type = "bandpass"; filtro.frequency.value = 1700; filtro.Q.value = 0.6;
  filtro.connect(c.destination);
  const t0 = c.currentTime + 0.05;
  for (let t = 0; t < seg; t += 0.045) {
    const src = c.createBufferSource(), g = c.createGain();
    src.buffer = buf;
    const amp = 0.06 + 0.5 * (t / seg) ** 2;
    g.gain.setValueAtTime(0.0001, t0 + t);
    g.gain.exponentialRampToValueAtTime(amp, t0 + t + 0.004);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + t + 0.07);
    src.connect(g).connect(filtro);
    src.start(t0 + t);
    src.stop(t0 + t + 0.09);
    fontes.push(src);
  }
}
function pararRufar() {
  fontes.forEach((s) => { try { s.stop(); } catch {} });
  fontes = [];
}
// "tum" grave quando um degrau do pódio sobe
function bumbo() {
  const c = audio();
  if (!c) return;
  const t = c.currentTime;
  const o = c.createOscillator(), g = c.createGain();
  o.type = "sine";
  o.frequency.setValueAtTime(130, t);
  o.frequency.exponentialRampToValueAtTime(42, t + 0.3);
  g.gain.setValueAtTime(0.7, t);
  g.gain.exponentialRampToValueAtTime(0.001, t + 0.45);
  o.connect(g).connect(c.destination);
  o.start(t); o.stop(t + 0.5);
}
function prato() {
  const c = audio();
  if (!c) return;
  const t = c.currentTime;
  const src = c.createBufferSource(), hp = c.createBiquadFilter(), g = c.createGain();
  src.buffer = ruido(c, 2);
  hp.type = "highpass"; hp.frequency.value = 4500;
  g.gain.setValueAtTime(0.5, t);
  g.gain.exponentialRampToValueAtTime(0.001, t + 1.8);
  src.connect(hp).connect(g).connect(c.destination);
  src.start(t);
  // acorde de "tcharam"
  const lp = c.createBiquadFilter(), ga = c.createGain();
  lp.type = "lowpass"; lp.frequency.value = 2400;
  ga.gain.setValueAtTime(0.0001, t);
  ga.gain.exponentialRampToValueAtTime(0.09, t + 0.03);
  ga.gain.setValueAtTime(0.09, t + 0.6);
  ga.gain.exponentialRampToValueAtTime(0.0001, t + 1.8);
  lp.connect(ga).connect(c.destination);
  [261.6, 329.6, 392, 523.3].forEach((f) => {
    const o = c.createOscillator();
    o.type = "sawtooth"; o.frequency.value = f;
    o.connect(lp); o.start(t); o.stop(t + 1.9);
  });
}

/* ---------------- confete ---------------- */
function confete() {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const cv = $("#confete"), ctx = cv.getContext("2d");
  const dpr = Math.min(2, devicePixelRatio || 1);
  const W = (cv.width = innerWidth * dpr), H = (cv.height = innerHeight * dpr);
  const cores = ["#e3192b", "#ffffff", "#f2c14e", "#c9ccd1", "#ff5a67"];
  const ps = Array.from({ length: 220 }, () => ({
    x: W / 2 + (Math.random() - 0.5) * W * 0.3, y: H * 0.55,
    vx: (Math.random() - 0.5) * 26 * dpr, vy: -(10 + Math.random() * 22) * dpr,
    r: (4 + Math.random() * 6) * dpr, a: Math.random() * 6, va: (Math.random() - 0.5) * 0.4,
    c: cores[(Math.random() * cores.length) | 0],
  }));
  const fim = performance.now() + 4200;
  const quadro = (t) => {
    ctx.clearRect(0, 0, W, H);
    if (t > fim || show.hidden) return;
    for (const p of ps) {
      p.vy += 0.55 * dpr; p.vx *= 0.985; p.x += p.vx; p.y += p.vy; p.a += p.va;
      ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.a);
      ctx.fillStyle = p.c; ctx.fillRect(-p.r, -p.r / 2, p.r * 2, p.r);
      ctx.restore();
    }
    requestAnimationFrame(quadro);
  };
  requestAnimationFrame(quadro);
}

/* ---------------- início ---------------- */
rota();
