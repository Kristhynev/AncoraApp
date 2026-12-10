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
] as const;

export type GuardianKey = (typeof GUARDIANS)[number]["key"];
export type Guardian = (typeof GUARDIANS)[number];

export function guardianByKey(key: string): Guardian {
  return GUARDIANS.find((guardian) => guardian.key === key) ?? GUARDIANS[0];
}
