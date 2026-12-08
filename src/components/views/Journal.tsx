"use client";

import { BookOpen, Feather, PenLine, Search, Trash2 } from "lucide-react";
import { useMemo, useState } from "react";
import { useApp } from "@/components/AppContext";
import { Card, EmptyState, MoodDot, SectionHeader } from "@/components/ui";
import { formatDay, JOURNAL_PROMPTS, moodInfo } from "@/lib/types";

export function Journal() {
  const { state, today, action, busy } = useApp();
  const [prompt, setPrompt] = useState<string>(JOURNAL_PROMPTS[0]);
  const [body, setBody] = useState("");
  const [mood, setMood] = useState<number | null>(null);
  const [search, setSearch] = useState("");

  const entries = useMemo(
    () => state.journal.filter((entry) => `${entry.body} ${entry.prompt ?? ""}`.toLowerCase().includes(search.toLowerCase())),
    [state.journal, search],
  );
  const words = state.journal.reduce((sum, entry) => sum + entry.body.trim().split(/\s+/).filter(Boolean).length, 0);
  const daysWritten = new Set(state.journal.map((entry) => entry.day)).size;

  async function save() {
    if (body.trim().length < 2) return;
    const ok = await action("/api/journal", {
      method: "POST",
      body: JSON.stringify({ day: today, prompt: prompt === "Escrita livre" ? null : prompt, body, mood }),
    }, "Texto guardado no seu diário.");
    if (ok) {
      setBody("");
      setMood(null);
    }
  }

  return (
    <div className="space-y-6">
      <SectionHeader
        eyebrow="página em branco"
        title="Diário de bordo"
        description="Escreva como vier. Não precisa fazer sentido, não precisa estar bonito."
      />

      <div className="grid gap-5 lg:grid-cols-12">
        <div className="space-y-5 lg:col-span-8">
          <Card>
            <p className="eyebrow text-sage">uma pergunta para começar</p>
            <div className="mt-4 flex flex-wrap gap-2">
              {[...JOURNAL_PROMPTS, "Escrita livre"].map((item) => (
                <button key={item} className={`chip ${prompt === item ? "chip-active" : ""}`} onClick={() => setPrompt(item)}>{item}</button>
              ))}
            </div>
            <div className="mt-5 rounded-t-2xl border border-b-0 border-line bg-[#fbf8f0] px-5 py-3">
              <p className="font-display text-sm italic text-[#6d7a73]">{prompt === "Escrita livre" ? "O que estiver passando..." : prompt}</p>
            </div>
            <textarea
              className="min-h-[220px] w-full resize-y rounded-b-2xl rounded-t-none border border-line bg-[#fffdf9] px-5 py-4 text-[0.95rem] leading-[1.9] text-ink outline-none focus:border-sage"
              style={{ backgroundImage: "repeating-linear-gradient(transparent, transparent 30px, #eeeae0 31px)" }}
              placeholder="Hoje eu percebi que..."
              value={body}
              maxLength={5000}
              onChange={(event) => setBody(event.target.value)}
            />
            <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <span className="text-xs text-muted">Humor (opcional):</span>
                {[1, 2, 3, 4, 5].map((value) => (
                  <button
                    key={value}
                    title={moodInfo(value).label}
                    onClick={() => setMood(mood === value ? null : value)}
                    className={`rounded-full border p-0.5 transition ${mood === value ? "border-sage" : "border-transparent hover:border-line"}`}
                  >
                    <MoodDot value={value} size={28} />
                  </button>
                ))}
              </div>
              <div className="flex items-center gap-3">
                <span className="text-xs text-muted">{body.trim().split(/\s+/).filter(Boolean).length} palavras</span>
                <button className="btn btn-primary" onClick={save} disabled={busy || body.trim().length < 2}>
                  <PenLine size={16} /> Guardar texto
                </button>
              </div>
            </div>
          </Card>

          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="eyebrow text-sage">o que você já escreveu</p>
            <div className="relative">
              <Search size={15} className="absolute top-1/2 left-3 -translate-y-1/2 text-muted" />
              <input className="input w-[220px] py-2 pl-9 text-sm" placeholder="Buscar no diário" value={search} onChange={(event) => setSearch(event.target.value)} />
            </div>
          </div>

          {entries.length ? (
            <div className="space-y-4">
              {entries.map((entry) => (
                <Card key={entry.id} className="card-hover">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="flex items-center gap-3">
                      {entry.mood ? <MoodDot value={entry.mood} size={34} /> : <span className="flex h-[34px] w-[34px] items-center justify-center rounded-full bg-[#f6efdb] text-[#8a7134]"><Feather size={16} /></span>}
                      <div>
                        <p className="font-display text-lg leading-tight text-ink">{entry.prompt ?? "Escrita livre"}</p>
                        <p className="mt-0.5 text-xs text-muted">{formatDay(entry.day, { day: "2-digit", month: "long", year: "numeric" })} · {new Date(entry.createdAt).toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit", timeZone: "America/Sao_Paulo" })}</p>
                      </div>
                    </div>
                    <button
                      className="rounded-full p-2 text-[#b4ada0] transition hover:bg-[#f9e8dd] hover:text-clay"
                      title="Remover texto"
                      onClick={() => action(`/api/journal/${entry.id}`, { method: "DELETE" }, "Texto removido.")}
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>
                  <p className="mt-4 text-[0.92rem] leading-[1.85] whitespace-pre-wrap text-[#4c5d56]">{entry.body}</p>
                </Card>
              ))}
            </div>
          ) : (
            <EmptyState
              icon={<BookOpen size={22} />}
              title={search ? "Nada encontrado por aqui" : "A primeira página é sua"}
              description={search ? "Tente outra palavra na busca." : "Escreva duas linhas sobre hoje. O resto vem quando quiser."}
            />
          )}
        </div>

        <div className="space-y-5 lg:col-span-4">
          <div className="rounded-[24px] bg-[#e9f0e8] p-6">
            <Feather size={24} className="text-sage" />
            <h3 className="font-display mt-4 text-xl text-ink">Escrever sem regra</h3>
            <ul className="mt-4 space-y-3 text-sm leading-relaxed text-[#5f7268]">
              <li>· Comece por uma frase curta, mesmo incompleta.</li>
              <li>· Se travar, descreva o que seus olhos veem agora.</li>
              <li>· Não releia para corrigir. Só deixe sair.</li>
            </ul>
            <div className="divider my-5" />
            <p className="font-display text-sm italic leading-relaxed text-[#4f6a5c]">“Escrever é uma maneira de se escutar.”</p>
          </div>
          <Card>
            <p className="eyebrow text-sage">sua escrita em números</p>
            <div className="mt-4 grid grid-cols-3 gap-2 text-center">
              <div className="rounded-2xl bg-[#f6f3eb] p-3"><p className="font-display text-2xl text-ink">{state.journal.length}</p><p className="text-[0.68rem] text-muted">textos</p></div>
              <div className="rounded-2xl bg-[#f6f3eb] p-3"><p className="font-display text-2xl text-ink">{words}</p><p className="text-[0.68rem] text-muted">palavras</p></div>
              <div className="rounded-2xl bg-[#f6f3eb] p-3"><p className="font-display text-2xl text-ink">{daysWritten}</p><p className="text-[0.68rem] text-muted">dias</p></div>
            </div>
            <p className="mt-4 text-xs leading-relaxed text-muted">Cada texto fica guardado só para você, neste espaço.</p>
          </Card>
        </div>
      </div>
    </div>
  );
}
