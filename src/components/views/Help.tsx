"use client";

import { ArrowUpRight, HeartHandshake, Phone, ShieldAlert } from "lucide-react";
import { SectionHeader } from "@/components/ui";

export function Help() {
  return (
    <div className="mx-auto max-w-3xl space-y-5">
      <SectionHeader eyebrow="você não precisa passar por isso só" title="Buscar ajuda" description="Falar com alguém pode ser o próximo passo. Escolha a opção que parece mais possível agora." />
      <section className="rounded-[22px] border-2 border-black bg-[#171717] p-6 text-[#f4f1eb] shadow-[5px_5px_0_var(--accent)] sm:p-8">
        <div className="flex items-center gap-3"><span className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#f4f1eb] text-black"><HeartHandshake size={23} /></span><div><p className="eyebrow text-[#d0cec8]">apoio emocional · gratuito · 24 horas</p><h2 className="font-display mt-1 text-2xl">Centro de Valorização da Vida</h2></div></div>
        <p className="mt-5 max-w-xl text-sm leading-relaxed text-[#e0ded8]">O CVV oferece escuta e apoio emocional, com sigilo, por telefone e outros canais.</p>
        <div className="mt-5 flex flex-wrap gap-3"><a href="tel:188" className="btn border-2 border-[#f4f1eb] bg-[#f4f1eb] text-black"><Phone size={16} /> Ligar 188</a><a href="https://www.cvv.org.br/" target="_blank" rel="noreferrer" className="btn border-2 border-[#f4f1eb] bg-transparent text-[#f4f1eb]">Outros canais <ArrowUpRight size={15} /></a></div>
      </section>
      <section className="rounded-[22px] border-2 border-black bg-[#e4e1db] p-5 sm:p-6">
        <div className="flex items-center gap-3"><ShieldAlert size={21} className="text-black" /><h2 className="font-display text-xl text-ink">Perigo imediato?</h2></div>
        <p className="mt-2 text-sm leading-relaxed text-muted">Se você ou alguém estiver em risco imediato, ligue agora para o serviço de emergência.</p>
        <div className="mt-4 flex flex-wrap gap-3">
          <a href="tel:192" className="btn btn-primary"><Phone size={16} />Ligar SAMU · 192</a>
          <a href="tel:188" className="btn btn-outline"><Phone size={16} />Ligar CVV · 188</a>
          <a href="tel:190" className="btn btn-soft"><Phone size={16} />Polícia · 190</a>
        </div>
      </section>
      <p className="text-center text-xs leading-relaxed text-muted">O Âncora não substitui cuidado profissional. Se puder, procure também alguém de confiança ou um profissional de saúde.</p>
    </div>
  );
}
