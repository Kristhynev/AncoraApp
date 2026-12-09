"use client";

import { Anchor, Dices, Plus, Sparkles, Star, Trash2, X } from "lucide-react";
import { useMemo, useState } from "react";
import { useApp } from "@/components/AppContext";
import { Card, EmptyState, SectionHeader } from "@/components/ui";
import { ANCHOR_CATEGORIES, TONES, toneInfo } from "@/lib/types";

export function Anchors() {
  const { state, action, busy } = useApp();
  const [open, setOpen] = useState(false);
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [category, setCategory] = useState<string>(ANCHOR_CATEGORIES[2]);
  const [tone, setTone] = useState<string>("sage");
  const [filter, setFilter] = useState("Todas");
  const [spotlight, setSpotlight] = useState<number | null>(null);

  const visible = useMemo(() => {
    const list = state.anchors.filter((anchor) => {
      if (filter === "Todas") return true;
      if (filter === "Favoritas") return anchor.favorite;
      return anchor.category === filter;
    });
    return [...list].sort((a, b) => Number(b.favorite) - Number(a.favorite) || b.id - a.id);
  }, [state.anchors, filter]);

  async function create() {
    if (!title.trim() || !body.trim()) return;
    const ok = await action("/api/anchors", {
      method: "POST",
      body: JSON.stringify({ title, body, category, tone }),
    }, "Nova âncora guardada.");
    if (ok) {
      setTitle("");
      setBody("");
      setOpen(false);
      setFilter("Todas");
    }
  }

  function draw() {
    if (!state.anchors.length) return;
    const pick = state.anchors[Math.floor(Math.random() * state.anchors.length)];
    setSpotlight(pick.id);
    setFilter("Todas");
  }

  return (
    <div className="space-y-6">
      <SectionHeader
        eyebrow="o que te segura"
        title="Minhas âncoras"
        description="Pessoas, lugares, frases e pequenas coisas que te trazem de volta quando o dia fica difícil."
        action={
          <div className="flex flex-wrap gap-2">
            <button className="btn btn-soft" onClick={draw}><Dices size={16} /> Sortear uma</button>
            <button className="btn btn-primary" onClick={() => setOpen((value) => !value)}>
              {open ? <><X size={16} /> Fechar</> : <><Plus size={16} /> Nova âncora</>}
            </button>
          </div>
        }
      />

      {spotlight && (() => {
        const picked = state.anchors.find((a) => a.id === spotlight);
        if (!picked) return null;
        const tone = toneInfo(picked.tone);
        return (
          <div className="animate-fade-up rounded-[24px] border p-6 md:p-8" style={{ background: tone.bg, borderColor: tone.border }}>
            <div className="flex items-center gap-2"><Sparkles size={16} style={{ color: tone.ink }} /><p className="eyebrow" style={{ color: tone.ink }}>a âncora que apareceu para você</p></div>
            <h3 className="font-display mt-4 text-2xl" style={{ color: tone.ink }}>{picked.title}</h3>
            <p className="mt-3 max-w-2xl text-[1.02rem] leading-relaxed" style={{ color: tone.ink, opacity: 0.85 }}>{picked.body}</p>
            <button className="mt-5 text-xs font-semibold underline" style={{ color: tone.ink }} onClick={() => setSpotlight(null)}>Guardar só comigo</button>
          </div>
        );
      })()}

      {open && (
        <Card className="animate-fade-up">
          <div className="flex items-center gap-2"><Anchor size={17} className="text-sage" /><p className="eyebrow text-sage">criar uma âncora</p></div>
          <div className="mt-5 grid gap-4 md:grid-cols-2">
            <div>
              <label className="mb-2 block text-xs font-semibold text-[#5d6a63]">Um nome curto</label>
              <input className="input" placeholder="Ex.: A voz da minha avó" value={title} maxLength={120} onChange={(event) => setTitle(event.target.value)} />
            </div>
            <div>
              <label className="mb-2 block text-xs font-semibold text-[#5d6a63]">Categoria</label>
              <div className="flex flex-wrap gap-2">
                {ANCHOR_CATEGORIES.map((item) => (
                  <button key={item} className={`chip ${category === item ? "chip-active" : ""}`} onClick={() => setCategory(item)}>{item}</button>
                ))}
              </div>
            </div>
          </div>
          <div className="mt-4">
            <label className="mb-2 block text-xs font-semibold text-[#5d6a63]">O que isso te lembra?</label>
            <textarea className="input min-h-[90px] resize-y leading-relaxed" placeholder="Escreva do seu jeito: o que acontece em você quando lembra disso?" value={body} maxLength={1000} onChange={(event) => setBody(event.target.value)} />
          </div>
          <div className="mt-5 flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-2">
              <span className="text-xs text-muted">Cor do cartão:</span>
              {TONES.map((item) => (
                <button
                  key={item.key}
                  title={item.key}
                  onClick={() => setTone(item.key)}
                  className="h-7 w-7 rounded-full border-2 transition"
                  style={{ background: item.bg, borderColor: tone === item.key ? item.ink : "transparent", boxShadow: tone === item.key ? `0 0 0 2px ${item.bg}` : "none" }}
                />
              ))}
            </div>
            <button className="btn btn-primary" onClick={create} disabled={busy || !title.trim() || !body.trim()}><Plus size={16} /> Guardar âncora</button>
          </div>
        </Card>
      )}

      <div className="flex flex-wrap gap-2">
        {["Todas", "Favoritas", ...ANCHOR_CATEGORIES].map((item) => (
          <button key={item} className={`chip ${filter === item ? "chip-active" : ""}`} onClick={() => setFilter(item)}>{item}</button>
        ))}
      </div>

      {visible.length ? (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {visible.map((anchor) => {
            const tone = toneInfo(anchor.tone);
            return (
              <div
                key={anchor.id}
                className="card-hover relative flex min-h-[210px] flex-col justify-between rounded-[22px] border p-5"
                style={{ background: tone.bg, borderColor: spotlight === anchor.id ? tone.ink : tone.border }}
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <span className="rounded-full bg-white/70 px-3 py-1 text-[0.68rem] font-semibold uppercase tracking-wider" style={{ color: tone.ink }}>{anchor.category}</span>
                    <div className="flex gap-1">
                      <button
                        title={anchor.favorite ? "Tirar dos favoritos" : "Marcar como favorita"}
                        onClick={() => action(`/api/anchors/${anchor.id}`, { method: "PATCH", body: JSON.stringify({ favorite: !anchor.favorite }) }, anchor.favorite ? "Removida dos favoritos." : "Marcada como favorita.")}
                        className="rounded-full p-1.5 transition hover:bg-white/60"
                        style={{ color: tone.ink }}
                      >
                        <Star size={16} fill={anchor.favorite ? tone.ink : "none"} />
                      </button>
                      <button
                        title="Remover âncora"
                        onClick={() => { if (spotlight === anchor.id) setSpotlight(null); void action(`/api/anchors/${anchor.id}`, { method: "DELETE" }, "Âncora removida."); }}
                        className="rounded-full p-1.5 opacity-50 transition hover:bg-white/60 hover:opacity-100"
                        style={{ color: tone.ink }}
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>
                  </div>
                  <h3 className="font-display mt-5 text-[1.35rem] leading-tight" style={{ color: tone.ink }}>{anchor.title}</h3>
                  <p className="mt-3 text-sm leading-relaxed" style={{ color: tone.ink, opacity: 0.82 }}>{anchor.body}</p>
                </div>
                <div className="mt-5 flex items-center gap-2 text-[0.7rem]" style={{ color: tone.ink, opacity: 0.6 }}>
                  <Anchor size={12} /> um ponto de apoio
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <EmptyState
          icon={<Anchor size={22} />}
          title="Nenhuma âncora por aqui"
          description={filter === "Todas" ? "Crie sua primeira âncora: uma frase, uma pessoa ou um lugar que te acolhe." : "Nada nesse filtro ainda. Experimente outra categoria."}
          action={<button className="btn btn-primary" onClick={() => setOpen(true)}><Plus size={16} /> Criar âncora</button>}
        />
      )}

      <p className="text-center text-xs text-[#9aa59d]">Dica: deixe suas favoritas no topo para encontrá-las rápido nos dias difíceis.</p>
    </div>
  );
}
