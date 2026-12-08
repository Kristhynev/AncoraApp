"use client";

import { Check, HeartPulse, Save, Trash2 } from "lucide-react";
import { useState } from "react";
import { useApp } from "@/components/AppContext";
import { Card, EmptyState, MoodDot, MoodIcon, SectionHeader } from "@/components/ui";
import { CHECKIN_TAGS, formatDay, moodInfo } from "@/lib/types";

export function Checkin() {
  const { state, today, prefillMood, action, busy, go } = useApp();
  const todayCheckin = state.checkins.find((c) => c.day === today);

  const [mood, setMood] = useState<number>(prefillMood ?? todayCheckin?.mood ?? 3);
  const [energy, setEnergy] = useState<number>(todayCheckin?.energy ?? 3);
  const [tags, setTags] = useState<string[]>(todayCheckin?.tags ?? []);
  const [note, setNote] = useState<string>(todayCheckin?.note ?? "");


  async function save() {
    const ok = await action(
      "/api/checkins",
      {
        method: "POST",
        body: JSON.stringify({ day: today, mood, energy, tags, note: note.trim() || null }),
      },
      todayCheckin ? "Check-in de hoje atualizado." : "Check-in guardado. Um passo de cada vez.",
    );
    if (ok && !todayCheckin) go("hoje");
  }

  function toggleTag(tag: string) {
    setTags((current) => (current.includes(tag) ? current.filter((t) => t !== tag) : [...current, tag].slice(0, 8)));
  }

  return (
    <div className="space-y-6">
      <SectionHeader
        eyebrow="um minuto de atenção"
        title="Check-in de hoje"
        description="Nomear o que se sente já é uma forma de cuidar. Não existe resposta certa."
      />

      <div className="grid gap-5 lg:grid-cols-12">
        <div className="space-y-5 lg:col-span-8">
          <Card>
            <div className="flex items-center justify-between">
              <p className="eyebrow text-sage">01 · como você se sente?</p>
              {todayCheckin && (
                <span className="flex items-center gap-1.5 rounded-full bg-[#e8f1eb] px-3 py-1 text-xs font-semibold text-sage">
                  <Check size={13} /> registrado hoje
                </span>
              )}
            </div>
            <div className="mt-5 grid grid-cols-2 gap-2.5 sm:grid-cols-5">
              {[1, 2, 3, 4, 5].map((value) => {
                const info = moodInfo(value);
                const selected = mood === value;
                return (
                  <button
                    key={value}
                    onClick={() => setMood(value)}
                    className="flex flex-col items-center gap-2 rounded-2xl border px-2 py-4 transition"
                    style={{
                      borderColor: selected ? info.color : "#ebe6da",
                      background: selected ? info.soft : "#fffdf9",
                      boxShadow: selected ? `0 8px 20px ${info.color}22` : "none",
                    }}
                  >
                    <span className="flex h-11 w-11 items-center justify-center rounded-full" style={{ background: info.soft, color: info.color }}>
                      <MoodIcon value={value} size={23} />
                    </span>
                    <span className="text-xs font-semibold" style={{ color: selected ? info.color : "#5d6a63" }}>{info.label}</span>
                  </button>
                );
              })}
            </div>
          </Card>

          <Card>
            <p className="eyebrow text-sage">02 · como está sua energia?</p>
            <div className="mt-5 flex flex-wrap items-center gap-2">
              {[1, 2, 3, 4, 5].map((value) => (
                <button
                  key={value}
                  onClick={() => setEnergy(value)}
                  className={`flex h-12 flex-1 min-w-[52px] items-center justify-center gap-1 rounded-xl border text-sm font-semibold transition ${energy === value ? "border-sage bg-[#e8f1eb] text-sage" : "border-line bg-cream text-muted hover:border-sage/60"}`}
                >
                  {value}
                  <span className="hidden text-[0.65rem] font-normal sm:inline">
                    {["", "baixa", "", "média", "", "boa", "", "alta", "", "cheia"][value * 2 - 1]}
                  </span>
                </button>
              ))}
            </div>
            <p className="mt-3 text-xs text-muted">1 · sem energia &nbsp;→&nbsp; 5 · energia cheia</p>
          </Card>

          <Card>
            <p className="eyebrow text-sage">03 · o que está por perto hoje?</p>
            <p className="mt-2 text-sm text-muted">Marque o que está influenciando o seu dia (opcional).</p>
            <div className="mt-4 flex flex-wrap gap-2">
              {CHECKIN_TAGS.map((tag) => (
                <button key={tag} className={`chip ${tags.includes(tag) ? "chip-active" : ""}`} onClick={() => toggleTag(tag)}>
                  {tags.includes(tag) && <Check size={12} className="mr-1 inline" />}
                  {tag}
                </button>
              ))}
            </div>
          </Card>

          <Card>
            <p className="eyebrow text-sage">04 · quer deixar uma nota?</p>
            <textarea
              className="input mt-4 min-h-[110px] resize-y leading-relaxed"
              placeholder="Uma frase já basta. O que você gostaria de registrar sobre hoje?"
              value={note}
              maxLength={800}
              onChange={(event) => setNote(event.target.value)}
            />
            <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
              <span className="text-xs text-muted">{note.length}/800 · só você vê isso</span>
              <button className="btn btn-primary" onClick={save} disabled={busy}>
                <Save size={16} /> {todayCheckin ? "Atualizar check-in" : "Guardar check-in"}
              </button>
            </div>
          </Card>
        </div>

        <div className="space-y-5 lg:col-span-4">
          <div className="rounded-[24px] bg-[#123a37] p-6 text-[#f3f4e8]">
            <HeartPulse size={24} className="text-[#9dc9b5]" />
            <h3 className="font-display mt-4 text-xl">Por que registrar?</h3>
            <p className="mt-3 text-sm leading-relaxed text-[#c1d6cc]">
              O humor muda, e tudo bem. Com o tempo, os registros mostram padrões com carinho: o que pesa, o que ajuda e quando você precisa de mais pausa.
            </p>
            <div className="divider my-5 opacity-30" />
            <p className="font-display text-sm italic leading-relaxed text-[#dce8dc]">
              “Dar um nome ao que se sente é o primeiro passo para não ser levado por isso.”
            </p>
          </div>

          <Card>
            <p className="eyebrow text-sage">histórico recente</p>
            {state.checkins.length ? (
              <div className="soft-scroll mt-4 max-h-[420px] space-y-2 overflow-y-auto pr-1">
                {state.checkins.slice(0, 10).map((entry) => (
                  <div key={entry.id} className="flex items-start gap-3 rounded-2xl border border-line bg-[#fcfaf5] p-3">
                    <MoodDot value={entry.mood} size={34} />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <p className="text-sm font-semibold text-ink">{moodInfo(entry.mood).label}</p>
                        <span className="shrink-0 text-[0.7rem] text-muted">{formatDay(entry.day, { day: "2-digit", month: "short" })}</span>
                      </div>
                      <p className="mt-0.5 text-xs text-muted">energia {entry.energy}/5 {entry.tags.length ? `· ${entry.tags.slice(0, 2).join(", ")}` : ""}</p>
                      {entry.note && <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-[#6d7a73]">“{entry.note}”</p>}
                    </div>
                    <button
                      className="shrink-0 rounded-full p-1.5 text-[#b4ada0] transition hover:bg-[#f9e8dd] hover:text-clay"
                      title="Remover registro"
                      onClick={() => action(`/api/checkins/${entry.id}`, { method: "DELETE" }, "Registro removido.")}
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                ))}
              </div>
            ) : (
              <div className="mt-4"><EmptyState icon={<HeartPulse size={20} />} title="Comece por hoje" description="Seu primeiro check-in cria o ponto de partida." /></div>
            )}
          </Card>
        </div>
      </div>
    </div>
  );
}
