"use client";

import { Check, RotateCcw, Sparkles } from "lucide-react";
import { useState } from "react";
import { SectionHeader } from "@/components/ui";

const ACTIONS = [
  "Tomar um gole de água.",
  "Sentir os pés apoiados no chão.",
  "Abrir a janela por um minuto.",
  "Soltar os ombros e descruzar a mandíbula.",
  "Lavar o rosto ou as mãos com água morna.",
  "Mandar só um ‘pensei em você’ para alguém seguro.",
  "Colocar uma música que você já conhece.",
  "Sentar ou deitar por dois minutos, sem tarefa.",
  "Afastar um objeto que esteja incomodando.",
  "Fazer uma expiração um pouco mais longa que a inspiração.",
];

export function MicroActions() {
  const [done, setDone] = useState<number[]>([]);
  const toggle = (index: number) => setDone((current) => current.includes(index) ? current.filter((item) => item !== index) : [...current, index]);

  return (
    <div className="mx-auto max-w-3xl space-y-5">
      <SectionHeader eyebrow="passos pequenos contam" title="Lista de microações" description="Não é uma lista para terminar. Escolha uma que pareça leve — ou nenhuma." action={done.length > 0 ? <button className="btn btn-soft" onClick={() => setDone([])}><RotateCcw size={14} /> Limpar</button> : undefined} />
      <div className="space-y-2.5">
        {ACTIONS.map((action, index) => {
          const selected = done.includes(index);
          return <button key={action} aria-pressed={selected} onClick={() => toggle(index)} className={`flex w-full items-center gap-3 rounded-2xl border-2 p-4 text-left transition ${selected ? "border-[var(--accent)] bg-[#e4e1db]" : "border-black bg-[#f4f1eb] hover:bg-[#ece9e3]"}`}>
            <span className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full border-2 border-black ${selected ? "bg-black text-white" : "bg-[#f4f1eb] text-transparent"}`}><Check size={16} strokeWidth={3} /></span>
            <span className={`text-sm leading-relaxed ${selected ? "text-muted line-through" : "text-ink"}`}>{action}</span>
          </button>;
        })}
      </div>
      <div className="flex items-center gap-2 rounded-xl border border-black bg-[#e4e1db] p-4 text-xs leading-relaxed text-muted"><Sparkles size={15} className="shrink-0 text-black" />{done.length === 0 ? "Marcar uma ação não cria obrigação. Você pode desfazer quando quiser." : `${done.length} microação${done.length === 1 ? "" : "ões"} escolhida${done.length === 1 ? "" : "s"}. Isso já basta por agora.`}</div>
    </div>
  );
}
