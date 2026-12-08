"use client";

import { Check, Palette, RotateCcw } from "lucide-react";
import { useApp } from "@/components/AppContext";
import { Card, SectionHeader } from "@/components/ui";
import { ACCENTS, type AccentKey } from "@/lib/types";

export function Appearance() {
  const { accent, setAccent, action, busy } = useApp();

  async function chooseAccent(key: AccentKey) {
    if (key === accent || busy) return;
    const previous = accent;
    setAccent(key);
    const ok = await action("/api/preferences", {
      method: "PATCH",
      body: JSON.stringify({ accent: key }),
    }, `Cor ${ACCENTS.find((item) => item.key === key)?.label.toLowerCase()} aplicada.`);
    if (!ok) setAccent(previous);
  }

  return (
    <div className="space-y-6">
      <SectionHeader eyebrow="seu espaço, suas escolhas" title="Aparência" description="Escolha qual cor ocupa o lugar do preto nos contornos, ícones e destaques do Âncora." />
      <Card>
        <div className="flex items-center gap-3">
          <span className="flex h-11 w-11 items-center justify-center rounded-xl border-2 border-black bg-[#e4e1db] text-black"><Palette size={20} /></span>
          <div><p className="font-display text-lg text-ink">Cor de destaque</p><p className="text-sm text-muted">A mudança é aplicada na hora e salva na sua conta.</p></div>
        </div>
        <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3">
          {ACCENTS.map((option) => {
            const selected = accent === option.key;
            return (
              <button key={option.key} onClick={() => void chooseAccent(option.key)} aria-pressed={selected}
                className={`flex items-center gap-3 rounded-2xl border-2 p-3 text-left transition hover:-translate-y-0.5 ${selected ? "border-[var(--accent)] bg-[#e9e6df] shadow-[3px_3px_0_var(--accent)]" : "border-black bg-[#f4f1eb]"}`}>
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border-2 border-black" style={{ backgroundColor: option.swatch }}>
                  {selected && <Check size={18} className="text-white" strokeWidth={3} />}
                </span>
                <span><span className="block text-sm font-bold text-ink">{option.label}</span><span className="mt-0.5 block text-[0.65rem] text-muted">{selected ? "Selecionada" : "Usar esta cor"}</span></span>
              </button>
            );
          })}
        </div>
      </Card>
      <div className="rounded-2xl border-2 border-black bg-[#ece9e3] p-5">
        <div className="flex items-center gap-2"><RotateCcw size={16} className="text-ink" /><p className="eyebrow text-muted">o que muda</p></div>
        <p className="mt-2 text-sm leading-relaxed text-muted">A cor escolhida substitui o preto nos elementos principais. Os fundos de papel permanecem claros para preservar a leitura e o contraste.</p>
      </div>
    </div>
  );
}
