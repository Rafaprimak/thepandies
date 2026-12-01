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
  { nome: "Beatriz", foto: "beatriz.jpg" },
  { nome: "Fer",     foto: "fer.jpg" },
  { nome: "Giovane", foto: "giovane.jpg" },
  { nome: "Gu",      foto: "gu.jpg" },
  { nome: "Kau",     foto: "kau.jpg" },
  { nome: "Lena",    foto: "lena.jpg" },
  { nome: "Luan",    foto: "" },
  { nome: "Manu",    foto: "manu.jpg" },
  { nome: "Mari",    foto: "" },
  { nome: "Nicole",  foto: "nicole.jpg" },
  { nome: "Rafa",    foto: "rafa.jpg" },
  { nome: "Thome",   foto: "" },
  { nome: "Valéria", foto: "valeria.jpg" },
  { nome: "Yas",     foto: "" },
];

// id: curto, sem espaço e NUNCA mude depois que a votação começar
// (os votos são guardados por esse id).
// A ordem aqui é a ordem da votação e da cerimônia (elogio e zoeira intercalados).
// palco: true = "Palco principal": deixe essas sempre no FIM da lista.
// Elas fecham a votação e a cerimônia com visual dourado próprio.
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
  { id: "dance",       titulo: "Melhor dance",                   frase: "Quando entra a parte de dança, todo mundo olha pra cá." },
  { id: "coracao",     titulo: "Coração do time",                frase: "Segura o grupo quando o treino dá errado." },
  { id: "promessa",    titulo: "Promessa de 2027",               frase: "Guarde esse nome. Ano que vem é dele(a)." },
  { id: "playlist",    titulo: "Melhor playlist",                frase: "O DJ oficial do ginásio." },
  { id: "performance", titulo: "Melhor performance",             frase: "Do primeiro 5, 6, 7, 8 até a pose final, entrega tudo." },
  { id: "animado",     titulo: "Mais animado",                   frase: "Bateria infinita, mesmo no quinto full-out." },
  { id: "quebrado",    titulo: "Mais quebrado",                  frase: "Gelo, fita, joelheira e fé." },
  { id: "maisuma",     titulo: "Quem é mais \"só mais uma vez\"?", frase: "A última tentativa nunca é a última." },

  // ---------- Palco principal ----------
  { id: "baselateral", titulo: "Melhor base lateral", frase: "Mão firme no pé, olho no flyer e sempre no tempo.", palco: true },
  { id: "basecentral", titulo: "Melhor base central", frase: "Segura o peso, o tempo e a estrutura inteira.",      palco: true },
  { id: "back",        titulo: "Melhor back",         frase: "Salva a queda antes dela acontecer.",                palco: true },
  { id: "melhorflyer", titulo: "Melhor flyer",        frase: "Lá em cima: leve, firme e sorrindo.",                palco: true },
];
