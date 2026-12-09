export const GUARDIANS = [
  {
    key: "musico",
    name: "Músico",
    title: "Afinador de silêncios",
    motto: "Até uma pausa tem ritmo.",
    gift: "escuta",
  },
  {
    key: "paladino",
    name: "Paladino",
    title: "Protetor de pequenos passos",
    motto: "Coragem também é descansar.",
    gift: "coragem",
  },
  {
    key: "filosofo",
    name: "Filósofo",
    title: "Guardião das perguntas",
    motto: "Nem toda resposta precisa chegar hoje.",
    gift: "perspectiva",
  },
  {
    key: "espiao",
    name: "Espião",
    title: "Observador do presente",
    motto: "Repare no que já está aqui.",
    gift: "atenção",
  },
  {
    key: "sabio",
    name: "Sábio",
    title: "Guardião da compreensão",
    motto: "Nem tudo precisa ser urgente.",
    gift: "sabedoria",
  },
  {
    key: "artista",
    name: "Artista",
    title: "Guardião das possibilidades",
    motto: "Cada dia pode ganhar outra forma.",
    gift: "criatividade",
  },
  {
    key: "explorador",
    name: "Explorador",
    title: "Descobridor de caminhos",
    motto: "Um passo pequeno ainda é movimento.",
    gift: "curiosidade",
  },
  {
    key: "detetive",
    name: "Detetive",
    title: "Leitor dos sinais",
    motto: "Observe o que ficou escondido.",
    gift: "clareza",
  },
  {
    key: "astronauta",
    name: "Astronauta",
    title: "Guardião dos novos horizontes",
    motto: "Até no silêncio existe universo.",
    gift: "esperança",
  },
] as const;

export type GuardianKey = (typeof GUARDIANS)[number]["key"];
export type Guardian = (typeof GUARDIANS)[number];

export function guardianOfDay(day: string): Guardian {
  const [year, month, date] = day.split("-").map(Number);
  const dayOfYear = Math.floor((Date.UTC(year, month - 1, date) - Date.UTC(year, 0, 1)) / 86_400_000);
  return GUARDIANS[(dayOfYear + year) % GUARDIANS.length];
}
