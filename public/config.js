// =====================================================================
//  THE PANDIES — configuração da premiação
//  Este arquivo é usado pelo site E pelo backend (functions/).
//  Para adicionar perguntas ou fotos, edite só aqui.
// =====================================================================

export const EDICAO = "2026";

// foto: coloque o arquivo em public/assets/fotos/ e escreva o nome aqui
// (ex.: foto: "adri.jpg"). Sem foto, aparece a inicial.
export const ATLETAS = [
  { nome: "Adri",    foto: "adri.jpg" },
  { nome: "Beatriz", foto: "" },
  { nome: "Fer",     foto: "fer.jpg" },
  { nome: "Giovane", foto: "giovane.jpg" },
  { nome: "Gu",      foto: "gu.jpg" },
  { nome: "Kau",     foto: "kau.jpg" },
  { nome: "Lena",    foto: "" },
  { nome: "Luan",    foto: "" },
  { nome: "Manu",    foto: "manu.jpg" },
  { nome: "Mari",    foto: "" },
  { nome: "Nicole",  foto: "" },
  { nome: "Rafa",    foto: "rafa.jpg" },
  { nome: "Thome",   foto: "" },
  { nome: "Valéria", foto: "valeria.jpg" },
  { nome: "Yas",     foto: "" },
];

// id: curto, sem espaço e NUNCA mude depois que a votação começar
// (os votos são guardados por esse id).
// A ordem aqui é a ordem da votação e da cerimônia (elogio e zoeira intercalados).
export const PERGUNTAS = [
  { id: "calouro",     titulo: "Calouro revelação",              frase: "Chegou ontem e já parece veterano." },
  { id: "spotter",     titulo: "Spotter do ano",                 frase: "Ninguém caiu no chão no seu turno." },
  { id: "dramatico",   titulo: "Mais dramático na queda",        frase: "Caiu de 30 cm e gritou como se fosse de 3 metros." },
  { id: "base",        titulo: "Base mais firme",                frase: "Se tá embaixo, ninguém cai." },
  { id: "pontual",     titulo: "Mais pontual",                   frase: "Chega antes do treinador abrir o ginásio." },
  { id: "contagem",    titulo: "Pior noção de contagem",         frase: "5, 6, 7, 8… e entrou no 9." },
  { id: "flyer",       titulo: "Flyer mais corajosa(o)",         frase: "Sobe em qualquer coisa, até em base nova." },
  { id: "biscoiteiro", titulo: "Mais biscoiteiro",               frase: "Tudo vira story, e fica de olho em cada like." },
  { id: "evoluiu",     titulo: "Mais evoluiu no ano",            frase: "Comparando janeiro com agora, parece outra pessoa." },
  { id: "cheerface",   titulo: "Melhor cheerface",               frase: "Sorriso que alcança a última fileira da arquibancada." },
  { id: "esqueceu",    titulo: "Esqueceu o laço/uniforme",       frase: "Sempre falta uma peça." },
  { id: "coracao",     titulo: "Coração do time",                frase: "Segura o grupo quando o treino dá errado." },
  { id: "fominha",     titulo: "Mais fominha no pós-treino",     frase: "Treina por 2h e come por 4." },
  { id: "promessa",    titulo: "Promessa de 2027",               frase: "Guarde esse nome. Ano que vem é dele(a)." },
  { id: "playlist",    titulo: "Melhor playlist do aquecimento", frase: "O DJ oficial do ginásio." },
  { id: "animado",     titulo: "Mais animado",                   frase: "Bateria infinita, mesmo no quinto full-out." },
  { id: "energia",     titulo: "Melhor energia no campeonato",   frase: "Na hora do palco, vira outra pessoa." },
  { id: "quebrado",    titulo: "Mais quebrado",                  frase: "Gelo, fita, joelheira e fé." },
  { id: "maisuma",     titulo: "Quem é mais \"só mais uma vez\"?", frase: "A última tentativa nunca é a última." },
];
