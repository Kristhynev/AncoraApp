"use client";

import { Check, Pause, Play, RotateCcw, Sparkles, Waves, Wind } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { useApp } from "@/components/AppContext";
import { Card, SectionHeader } from "@/components/ui";
import { formatDay, TECHNIQUES } from "@/lib/types";

const GROUNDING = [
  { count: 5, sense: "coisas que você vê", placeholder: "janela, xícara, sombra na parede..." },
  { count: 4, sense: "coisas que você sente", placeholder: "o tecido da camisa, o chão nos pés..." },
  { count: 3, sense: "sons que você ouve", placeholder: "pássaros, geladeira, trânsito..." },
  { count: 2, sense: "cheiros que percebe", placeholder: "café, chuva, sabonete..." },
  { count: 1, sense: "sabor que percebe", placeholder: "um gole d'água, o gosto do café..." },
];

export function Breathe() {
  const { state, today, autoStart, action, notify } = useApp();
  const [techniqueKey, setTechniqueKey] = useState<string>("calma");
  const [cycles, setCycles] = useState(4);
  const [running, setRunning] = useState(autoStart);
  const [elapsed, setElapsed] = useState(0);
  const [completed, setCompleted] = useState(false);
  const [answers, setAnswers] = useState<string[]>(Array(5).fill(""));
  const [grounded, setGrounded] = useState(false);

  const technique = useMemo(() => TECHNIQUES.find((t) => t.key === techniqueKey) ?? TECHNIQUES[0], [techniqueKey]);
  const cycleLength = technique.phases.reduce((sum, p) => sum + p.seconds, 0);
  const total = cycleLength * cycles;
  const elapsedRef = useRef(0);
  const lastTickRef = useRef(0);
  const savedRef = useRef(false);

  useEffect(() => {
    if (!running) return;
    lastTickRef.current = Date.now();
    const timer = window.setInterval(() => {
      const now = Date.now();
      const delta = (now - lastTickRef.current) / 1000;
      lastTickRef.current = now;
      elapsedRef.current = Math.min(total, elapsedRef.current + delta);
      setElapsed(elapsedRef.current);
      if (elapsedRef.current >= total) {
        setRunning(false);
        setCompleted(true);
        if (!savedRef.current) {
          savedRef.current = true;
          void action("/api/sessions", {
            method: "POST",
            body: JSON.stringify({ technique: technique.name, seconds: Math.round(total) }),
          }, "Pausa registrada. Leve isso com você.");
        }
      }
    }, 100);
    return () => window.clearInterval(timer);
  }, [running, total, technique.name, action]);

  function reset() {
    elapsedRef.current = 0;
    savedRef.current = false;
    setElapsed(0);
    setRunning(false);
    setCompleted(false);
  }

  function changeTechnique(key: string) {
    setTechniqueKey(key);
    reset();
  }

  function changeCycles(value: number) {
    setCycles(value);
    reset();
  }

  const phase = (() => {
    const within = elapsed % cycleLength;
    let start = 0;
    for (const item of technique.phases) {
      if (within < start + item.seconds || item === technique.phases[technique.phases.length - 1]) {
        return { label: item.label, progress: (within - start) / item.seconds, remaining: Math.ceil(item.seconds - (within - start)) };
      }
      start += item.seconds;
    }
    return { label: "Inspire", progress: 0, remaining: 4 };
  })();

  const scale = phase.label === "Segure" ? 1.16 : phase.label === "Inspire" ? 0.82 + phase.progress * 0.34 : 1.16 - phase.progress * 0.34;
  const progress = total ? elapsed / total : 0;
  const circumference = 2 * Math.PI * 128;

  async function finishGrounding() {
    const filled = answers.filter((a) => a.trim().length > 0);
    if (!filled.length) {
      notify("Anote ao menos uma coisa que percebeu.");
      return;
    }
    const body = GROUNDING.map((step, i) => `${step.count} ${step.sense}: ${answers[i].trim() || "—"}`).join("\n");
    const ok = await action("/api/journal", {
      method: "POST",
      body: JSON.stringify({ day: today, prompt: "Exercício 5 · 4 · 3 · 2 · 1", body }),
    }, "Exercício concluído e guardado no diário.");
    if (ok) {
      setGrounded(true);
      setAnswers(Array(5).fill(""));
      window.setTimeout(() => setGrounded(false), 6000);
    }
  }

  return (
    <div className="space-y-6">
      <SectionHeader
        eyebrow="voltar ao presente"
        title="Um pouco de ar"
        description="Escolha um ritmo, acompanhe o círculo e deixe o corpo encontrar o compasso."
      />

      <div className="grid gap-5 lg:grid-cols-12">
        <Card className="lg:col-span-8">
          <div className="flex flex-wrap gap-2">
            {TECHNIQUES.map((item) => (
              <button
                key={item.key}
                onClick={() => changeTechnique(item.key)}
                className={`rounded-2xl border px-4 py-2.5 text-left transition ${techniqueKey === item.key ? "border-sage bg-[#eaf3ed]" : "border-line bg-cream hover:border-sage/50"}`}
              >
                <span className="block text-sm font-semibold text-ink">{item.name}</span>
                <span className="text-xs text-muted">{item.subtitle}</span>
              </button>
            ))}
          </div>
          <p className="mt-3 text-sm text-muted">{technique.description}</p>

          <div className="relative mt-6 flex min-h-[340px] items-center justify-center overflow-hidden rounded-[24px] bg-gradient-to-b from-[#eef5ef] to-[#f7f2e7] sm:min-h-[400px]">
            <div className="pointer-events-none absolute inset-0 opacity-60">
              <div className="absolute top-8 left-8 h-24 w-24 rounded-full border border-[#a9cbb8]/50" />
              <div className="absolute right-10 bottom-10 h-40 w-40 rounded-full border border-[#a9cbb8]/40" />
            </div>
            <svg className="absolute h-[290px] w-[290px] -rotate-90 sm:h-[320px] sm:w-[320px]" viewBox="0 0 280 280" aria-hidden="true">
              <circle cx="140" cy="140" r="128" fill="none" stroke="#dce8de" strokeWidth="3" />
              <circle
                cx="140" cy="140" r="128" fill="none" stroke="#5f9785" strokeWidth="4" strokeLinecap="round"
                strokeDasharray={circumference} strokeDashoffset={circumference * (1 - progress)}
                style={{ transition: "stroke-dashoffset 0.15s linear" }}
              />
            </svg>
            <div
              className="relative flex h-[210px] w-[210px] items-center justify-center rounded-full border border-white/70 bg-[radial-gradient(circle_at_35%_30%,#e0f0e6,#87b7a3)] shadow-[0_20px_60px_rgba(95,151,133,0.35)] sm:h-[240px] sm:w-[240px]"
              style={{ transform: `scale(${running ? scale : 1})`, transition: "transform 0.15s linear" }}
            >
              <div className="text-center">
                <p className="eyebrow text-[#3b6c5d]">{completed ? "pausa concluída" : running ? phase.label : "pronto quando você quiser"}</p>
                <p className="font-display mt-2 text-5xl text-[#163e37]">{completed ? <Check size={44} className="mx-auto" /> : running ? phase.remaining : <Wind size={40} className="mx-auto opacity-70" />}</p>
                <p className="mt-2 text-xs text-[#3b6c5d]">
                  {completed ? "você voltou para si" : running ? `${Math.ceil((total - elapsed) / cycleLength)} ciclo(s) restantes` : `${cycles} ciclos · ~${Math.round(total / 60)} min`}
                </p>
              </div>
            </div>
          </div>

          <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs text-muted">Duração:</span>
              {[2, 4, 6].map((value) => (
                <button key={value} className={`chip ${cycles === value ? "chip-active" : ""}`} onClick={() => changeCycles(value)}>{value} ciclos</button>
              ))}
            </div>
            <div className="flex flex-wrap gap-2">
              <button className="btn btn-soft" onClick={reset}><RotateCcw size={15} /> Reiniciar</button>
              <button className="btn btn-primary" onClick={() => { if (completed) reset(); setRunning((value) => !value); }}>
                {running ? <><Pause size={16} /> Pausar</> : <><Play size={16} /> {elapsed > 0 ? "Continuar" : "Começar"}</>}
              </button>
            </div>
          </div>
          <p className="mt-4 text-xs leading-relaxed text-muted">
            Dica: inspire pelo nariz, expire devagar pela boca. Se sentir desconforto, volte ao seu ritmo natural — o exercício é seu.
          </p>
        </Card>

        <div className="space-y-5 lg:col-span-4">
          <div className="rounded-[24px] bg-[#123a37] p-6 text-[#f3f4e8]">
            <Waves size={24} className="text-[#9dc9b5]" />
            <h3 className="font-display mt-4 text-xl">Como funciona</h3>
            <ul className="mt-4 space-y-3 text-sm text-[#c1d6cc]">
              {technique.phases.map((item, index) => (
                <li key={index} className="flex items-center gap-3">
                  <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-white/10 text-xs font-semibold">{item.seconds}</span>
                  <span>{item.label} por {item.seconds} segundos</span>
                </li>
              ))}
            </ul>
            <div className="divider my-5 opacity-30" />
            <p className="text-xs leading-relaxed text-[#a9c7ba]">Uma pausa curta já ajuda o corpo a sair do modo alerta. Repetir é mais importante que acertar.</p>
          </div>

          <Card>
            <p className="eyebrow text-sage">suas últimas pausas</p>
            {state.sessions.length ? (
              <div className="mt-4 space-y-2">
                {state.sessions.slice(0, 5).map((session) => (
                  <div key={session.id} className="flex items-center justify-between rounded-xl border border-line bg-[#fcfaf5] px-3 py-2.5">
                    <div className="flex items-center gap-2.5">
                      <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#e8f1eb] text-sage"><Wind size={15} /></span>
                      <span className="text-sm font-medium text-ink">{session.technique}</span>
                    </div>
                    <span className="text-xs text-muted">{Math.max(1, Math.round(session.seconds / 60))} min · {formatDay(session.createdAt.slice(0, 10))}</span>
                  </div>
                ))}
              </div>
            ) : (
              <p className="mt-3 text-sm leading-relaxed text-muted">Nenhuma pausa ainda. A primeira pode ser agora.</p>
            )}
          </Card>
        </div>
      </div>

      <Card>
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <p className="eyebrow text-sage">exercício de ancoragem</p>
            <h3 className="font-display mt-2 text-2xl text-ink">5 · 4 · 3 · 2 · 1</h3>
            <p className="mt-1.5 max-w-lg text-sm text-muted">
              Quando a mente viaja para longe, os sentidos trazem você de volta. Anote o que percebe ao redor, sem pressa.
            </p>
          </div>
          <span className="flex items-center gap-1.5 rounded-full bg-[#f9e8dd] px-3 py-1.5 text-xs font-semibold text-clay"><Sparkles size={13} /> presente</span>
        </div>

        <div className="mt-6 grid gap-3 md:grid-cols-2">
          {GROUNDING.map((step, index) => (
            <div key={step.count} className="rounded-2xl border border-line bg-[#fcfaf5] p-4">
              <div className="flex items-center gap-3">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#e8f1eb] font-display text-base text-sage">{step.count}</span>
                <p className="text-sm font-semibold text-ink">{step.sense}</p>
              </div>
              <input
                className="input mt-3 text-sm"
                placeholder={step.placeholder}
                value={answers[index]}
                onChange={(event) => setAnswers((current) => current.map((a, i) => (i === index ? event.target.value : a)))}
              />
            </div>
          ))}
        </div>

        <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
          <p className="text-xs text-muted">{grounded ? "Pronto. Você está aqui, e isso basta. ✦" : "Ao concluir, guardamos suas percepções no diário."}</p>
          <button className="btn btn-clay" onClick={finishGrounding}><Check size={16} /> Concluir exercício</button>
        </div>
      </Card>
    </div>
  );
}
