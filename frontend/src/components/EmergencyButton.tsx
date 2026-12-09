"use client";

import { useState } from "react";
import { Phone, ShieldAlert, X } from "lucide-react";

export function EmergencyButton() {
  const [open, setOpen] = useState(false);

  return (
    <div className="fixed right-4 bottom-24 z-50 flex flex-col items-end gap-2 lg:right-6 lg:bottom-6">
      {open && (
        <div className="w-[min(19rem,calc(100vw-2rem))] rounded-2xl border-2 border-black bg-[#f4f1eb] p-3 shadow-[4px_4px_0_#000]" role="dialog" aria-label="Opções de ajuda imediata">
          <div className="mb-2 flex items-center justify-between px-1">
            <p className="text-sm font-bold text-ink">Você merece apoio</p>
            <button type="button" onClick={() => setOpen(false)} aria-label="Fechar opções de emergência" className="rounded-full p-1 hover:bg-[#e4e1db]"><X size={17} /></button>
          </div>
          <a className="flex items-center gap-3 rounded-xl bg-[#171717] px-3 py-3 text-white" href="tel:180">
            <Phone size={18} />
            <span><strong className="block text-sm">Ligue 180</strong><span className="text-xs text-[#d0cec8]">Apoio a mulheres em situação de violência</span></span>
          </a>
          <a className="mt-2 flex items-center gap-3 rounded-xl border border-black px-3 py-3 text-ink" href="tel:188">
            <Phone size={18} />
            <span><strong className="block text-sm">Ligue 188 · CVV</strong><span className="text-xs text-muted">Apoio emocional, gratuito e 24 horas</span></span>
          </a>
          <a className="mt-2 flex items-center gap-3 rounded-xl border border-[#8c2727] px-3 py-2.5 text-[#8c2727]" href="tel:192">
            <ShieldAlert size={18} />
            <span className="text-xs font-bold">Risco médico imediato? SAMU 192</span>
          </a>
          <p className="mt-2 px-1 text-[0.65rem] leading-relaxed text-muted">Toque no número para iniciar a ligação no seu dispositivo.</p>
        </div>
      )}
      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        aria-expanded={open}
        aria-haspopup="dialog"
        className="flex items-center gap-2 rounded-full border-2 border-[#7d2222] bg-[#a83131] px-4 py-3 text-xs font-extrabold uppercase tracking-wide text-white shadow-[3px_3px_0_#171717] transition hover:bg-[#8f2929]"
      >
        {open ? <X size={17} /> : <Phone size={17} />}
        <span>{open ? "Fechar" : "Ajuda imediata"}</span>
      </button>
    </div>
  );
}
