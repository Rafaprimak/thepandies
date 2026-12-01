// =====================================================================
//  THE PANDIES — configuração da premiação
//  Este arquivo é usado pelo site E pelo backend (functions/).
//  Para adicionar perguntas ou fotos, edite só aqui.
// =====================================================================

export const EDICAO = "2026";

// foto: coloque o arquivo em public/assets/fotos/ e escreva o nome aqui
// (ex.: foto: "adri.jpg"). Sem foto, aparece a inicial.
export const ATLETAS = [
  { nome: "Adri",    foto: "" },
  { nome: "Beatriz", foto: "" },
  { nome: "Fer",     foto: "" },
  { nome: "Giovane", foto: "" },
  { nome: "Gu",      foto: "" },
  { nome: "Ingrid",  foto: "" },
  { nome: "Kau",     foto: "" },
  { nome: "Lena",    foto: "" },
  { nome: "Luan",    foto: "" },
  { nome: "Maju",    foto: "" },
  { nome: "Manu",    foto: "" },
  { nome: "Mari",    foto: "" },
  { nome: "Nicole",  foto: "" },
  { nome: "Rafa",    foto: "" },
  { nome: "Thome",   foto: "" },
  { nome: "Valéria", foto: "" },
  { nome: "Yas",     foto: "" },
];

// id: curto, sem espaço e NUNCA mude depois que a votação começar
// (os votos são guardados por esse id).
export const PERGUNTAS = [
  { id: "calouro",   titulo: "Calouro revelação",            frase: "Chegou ontem e já parece veterano." },
  { id: "spotter",   titulo: "Spotter do ano",               frase: "Ninguém caiu no chão no seu turno." },
  { id: "pontual",   titulo: "Mais pontual",                 frase: "Chega antes do treinador abrir o ginásio." },
  { id: "promessa",  titulo: "Promessa de 2027",             frase: "Guarde esse nome. Ano que vem é dele(a)." },
  { id: "cheerface", titulo: "Melhor cheerface",             frase: "Sorriso que alcança a última fileira da arquibancada." },
  { id: "animado",   titulo: "Mais animado",                 frase: "Bateria infinita, mesmo no quinto full-out." },
  { id: "quebrado",  titulo: "Mais quebrado",                frase: "Gelo, fita, joelheira e fé." },
  { id: "maisuma",   titulo: "Quem é mais \"só mais uma vez\"?", frase: "A última tentativa nunca é a última." },
];
