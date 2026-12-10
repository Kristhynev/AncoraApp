export type Checkin = {
  id: number;
  day: string;
  mood: number;
  energy: number;
  tags: string[];
  note: string | null;
  isSample: boolean;
  createdAt: string;
};

export type JournalEntry = {
  id: number;
  day: string;
  prompt: string | null;
  body: string;
  mood: number | null;
  isSample: boolean;
  createdAt: string;
};

export type Anchor = {
  id: number;
  title: string;
  body: string;
  category: string;
  tone: string;
  favorite: boolean;
  isSample: boolean;
  createdAt: string;
};

export type BreathingSession = {
  id: number;
  technique: string;
  seconds: number;
  isSample: boolean;
  createdAt: string;
};

export type AppState = {
  checkins: Checkin[];
  journal: JournalEntry[];
  anchors: Anchor[];
  sessions: BreathingSession[];
};

export type ViewKey = "hoje" | "checkin" | "respirar" | "diario" | "ancoras" | "insights" | "aparencia" | "perfil" | "baixa-energia" | "ajuda" | "microacoes" | "contatos" | "chat";

export const MOODS = [
  { value: 1, label: "Tempestade", short: "Pesado", color: "#494845", soft: "#d8d5cf" },
  { value: 2, label: "Inquieto", short: "Inquieto", color: "#62605c", soft: "#e2dfd9" },
  { value: 3, label: "Neutro", short: "Neutro", color: "#393835", soft: "#e7e4de" },
  { value: 4, label: "Bem", short: "Bem", color: "#262523", soft: "#ece9e3" },
  { value: 5, label: "Radiante", short: "Radiante", color: "#111111", soft: "#f3f0ea" },
] as const;

export const CHECKIN_TAGS = [
  "Trabalho",
  "Sono",
  "Pessoas",
  "Corpo",
  "Mente",
  "Rotina",
  "Solidão",
  "Natureza",
  "Família",
  "Descanso",
];

export const JOURNAL_PROMPTS = [
  "O que te trouxe até aqui hoje?",
  "O que foi leve hoje?",
  "O que você precisa soltar?",
  "Três coisas que agradeço",
  "O que eu diria a um amigo agora?",
  "Uma coisa de cada vez: o que vem primeiro?",
];

export const ANCHOR_CATEGORIES = ["Pessoas", "Lugares", "Lembretes", "Pequenas coisas"];

export const TONES = [
  { key: "sage", bg: "#efede7", ink: "#262523", border: "#aaa7a0" },
  { key: "clay", bg: "#dedbd5", ink: "#171717", border: "#999690" },
  { key: "sky", bg: "#f7f5ef", ink: "#343330", border: "#bcb9b2" },
  { key: "sand", bg: "#e8e5df", ink: "#22211f", border: "#aaa7a0" },
] as const;

export const ACCENTS = [
  { key: "ink", label: "Tinta", color: "#171717", swatch: "#171717" },
  { key: "ocean", label: "Oceano", color: "#28536b", swatch: "#28536b" },
  { key: "forest", label: "Floresta", color: "#345847", swatch: "#345847" },
  { key: "berry", label: "Amora", color: "#713b50", swatch: "#713b50" },
  { key: "plum", label: "Ameixa", color: "#51446f", swatch: "#51446f" },
  { key: "copper", label: "Cobre", color: "#80513c", swatch: "#80513c" },
] as const;
export type AccentKey = (typeof ACCENTS)[number]["key"];
export function accentInfo(key: string) {
  return ACCENTS.find((item) => item.key === key) ?? ACCENTS[0];
}

export const TECHNIQUES = [
  {
    key: "calma",
    name: "Acalmar",
    subtitle: "4 · 7 · 8",
    description: "Para quando o peito está apertado e a mente acelerada.",
    phases: [
      { label: "Inspire", seconds: 4 },
      { label: "Segure", seconds: 7 },
      { label: "Expire", seconds: 8 },
    ],
  },
  {
    key: "foco",
    name: "Foco",
    subtitle: "4 · 4 · 6",
    description: "Um ritmo estável para voltar ao que importa.",
    phases: [
      { label: "Inspire", seconds: 4 },
      { label: "Segure", seconds: 4 },
      { label: "Expire", seconds: 6 },
    ],
  },
  {
    key: "equilibrio",
    name: "Equilíbrio",
    subtitle: "5 · 5",
    description: "Simples e sem esforço. Bom para começar.",
    phases: [
      { label: "Inspire", seconds: 5 },
      { label: "Expire", seconds: 5 },
    ],
  },
] as const;

export function moodInfo(value: number) {
  return MOODS.find((m) => m.value === value) ?? MOODS[2];
}

export function toneInfo(key: string) {
  return TONES.find((t) => t.key === key) ?? TONES[0];
}

export function localDay(date = new Date()) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export function shiftDay(day: string, delta: number) {
  const [y, m, d] = day.split("-").map(Number);
  const date = new Date(y, m - 1, d + delta);
  return localDay(date);
}

export function dayToDate(day: string, hour = 12) {
  const [y, m, d] = day.split("-").map(Number);
  return new Date(y, m - 1, d, hour);
}

export function formatDay(day: string, opts?: Intl.DateTimeFormatOptions) {
  const [y, m, d] = day.split("-").map(Number);
  return new Intl.DateTimeFormat("pt-BR", opts ?? { day: "2-digit", month: "short" }).format(
    new Date(y, m - 1, d, 12),
  );
}

export function formatLongDate(date = new Date()) {
  return new Intl.DateTimeFormat("pt-BR", {
    weekday: "long",
    day: "numeric",
    month: "long",
  }).format(date);
}

export function greeting(date = new Date()) {
  const h = date.getHours();
  if (h < 12) return "Bom dia";
  if (h < 18) return "Boa tarde";
  return "Boa noite";
}

export function computeStreak(checkins: Checkin[], today: string) {
  const days = new Set(checkins.map((c) => c.day));
  let cursor = days.has(today) ? today : shiftDay(today, -1);
  let streak = 0;
  while (days.has(cursor)) {
    streak += 1;
    cursor = shiftDay(cursor, -1);
  }
  return streak;
}
