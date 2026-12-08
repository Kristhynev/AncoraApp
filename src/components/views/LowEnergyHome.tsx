"use client";

import { ArrowRight, BookOpen, HeartHandshake, ListChecks, Wind } from "lucide-react";
import { useApp } from "@/components/AppContext";

export function LowEnergyHome() {
  const { go } = useApp();
  const options = [
    { key: "respirar" as const, title: "Respirar", description: "Um ritmo simples, sem precisar pensar muito.", icon: Wind, action: () => go("respirar", { autoStart: true }) },
    { key: "ajuda" as const, title: "Buscar ajuda", description: "Pessoas e serviços para quando você precisar.", icon: HeartHandshake, action: () => go("ajuda") },
    { key: "diario" as const, title: "Diário", description: "Tire um pouco do peso com algumas palavras.", icon: BookOpen, action: () => go("diario") },
    { key: "microacoes" as const, title: "Microações", description: "Pequenos passos que cabem na energia de agora.", icon: ListChecks, action: () => go("microacoes") },
  ];

  return (
    <div className="mx-auto max-w-3xl space-y-6 py-2">
      <div className="rounded-[24px] border-2 border-black bg-[#ece9e3] p-6 shadow-[5px_5px_0_var(--accent)] sm:p-8">
        <p className="eyebrow text-muted">modo baixa energia</p>
        <h1 className="font-display mt-3 text-3xl leading-tight text-ink sm:text-4xl">Hoje, o mínimo já é suficiente.</h1>
        <p className="mt-3 max-w-xl text-sm leading-relaxed text-muted">Sem sequência, metas ou check-ins. Escolha uma coisa pequena — ou só fique aqui um momento.</p>
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        {options.map(({ key, title, description, icon: Icon, action }) => (
          <button key={key} onClick={action} className="group flex min-h-[138px] items-center gap-4 rounded-[20px] border-2 border-black bg-[#f4f1eb] p-5 text-left shadow-[3px_3px_0_var(--accent)] transition hover:-translate-y-0.5 hover:shadow-[5px_5px_0_var(--accent)]">
            <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl border-2 border-black bg-[#e4e1db] text-black"><Icon size={24} /></span>
            <span className="min-w-0"><span className="font-display block text-xl text-ink">{title}</span><span className="mt-1 block text-sm leading-relaxed text-muted">{description}</span></span>
            <ArrowRight size={17} className="ml-auto shrink-0 text-black transition group-hover:translate-x-1" />
          </button>
        ))}
      </div>
      <p className="text-center text-xs text-muted">Você pode voltar ao modo completo a qualquer momento pelo ícone de bateria.</p>
    </div>
  );
}
