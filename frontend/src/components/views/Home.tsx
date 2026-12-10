"use client";

import {
  ArrowRight,
  BookOpen,
  Check,
  FlaskConical,
  HeartHandshake,
  HeartPulse,
  KeyRound,
  LifeBuoy,
  PenLine,
  Shield,
  Sparkles,
  Wind,
} from "lucide-react";
import { useApp } from "@/components/AppContext";
import { AnchorLogo } from "@/components/AnchorLogo";
import { GuardianPortrait } from "@/components/GuardianPortrait";
import { GUARDIANS, guardianByKey, type GuardianKey } from "@/lib/guardians";
import { Card, MoodChart, MoodDot, MoodIcon } from "@/components/ui";
import {
  computeStreak,
  dayToDate,
  formatDay,
  formatLongDate,
  moodInfo,
} from "@/lib/types";

export function Home() {
  const { state, today, go, quickMood, guardian: selectedGuardian, setGuardian, action, busy } = useApp();
  const guardian = guardianByKey(selectedGuardian);
  const todayCheckin = state.checkins.find((c) => c.day === today);
  const streak = computeStreak(state.checkins, today);
  const minutes = Math.round(state.sessions.reduce((sum, s) => sum + s.seconds, 0) / 60);
  const totalXp =
    state.checkins.filter((item) => !item.isSample).length * 500 +
    state.journal.filter((item) => !item.isSample).length * 800 +
    state.sessions.filter((item) => !item.isSample).length * 500 +
    state.anchors.filter((item) => !item.isSample).length * 100;
  const level = Math.floor(totalXp / 3000) + 1;
  const nextLevelXp = level * 3000;
  const levelStartXp = (level - 1) * 3000;
  const xpProgress = ((totalXp - levelStartXp) / 3000) * 100;
  const avgMood = state.checkins.length
    ? (state.checkins.reduce((sum, c) => sum + c.mood, 0) / state.checkins.length).toFixed(1).replace(".", ",")
    : "—";

  async function chooseGuardian(key: GuardianKey) {
    if (key === selectedGuardian || busy) return;
    setGuardian(key);
    const ok = await action("/api/preferences", {
      method: "PATCH",
      body: JSON.stringify({ guardian: key }),
    }, `${guardianByKey(key).name} agora acompanha sua jornada.`);
    if (!ok) setGuardian(selectedGuardian);
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="eyebrow mb-2 text-sage">{formatLongDate(dayToDate(today))} · cap. de hoje</p>
          <h1 className="font-display text-[2rem] leading-tight text-ink md:text-[2.55rem]">
            Cada cuidado conta.
          </h1>
          <p className="mt-1.5 text-sm text-muted">Sem pressa. Seu próximo passo já é progresso.</p>
        </div>
        <span className="hidden items-center gap-2 rounded-full border-2 border-black bg-[#f4f1eb] px-3.5 py-2 text-xs font-bold uppercase tracking-wide text-ink md:inline-flex">
          <span className="h-2 w-2 rounded-full bg-black" /> jornada pessoal
        </span>
      </div>

      <section className="overflow-hidden rounded-[25px] border-2 border-black bg-[#ece9e3] shadow-[7px_7px_0_#171717]">
        <div className="flex items-center justify-between border-b-2 border-black px-4 py-3.5 md:px-6">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl border-2 border-black bg-[#f8f6f1] text-black">
              <AnchorLogo className="h-6 w-6" />
            </span>
            <div>
              <p className="font-display text-base leading-none tracking-wide text-ink">ÂNCORA</p>
              <p className="mt-1 text-[0.62rem] font-bold uppercase tracking-[0.14em] text-muted">guilda do autocuidado</p>
            </div>
          </div>
          <span className="flex h-10 w-10 items-center justify-center rounded-full bg-black text-[#f4f1eb]" title="Seu espaço é só seu">
            <Shield size={19} />
          </span>
        </div>

        <div className="grid md:grid-cols-[1.05fr_.95fr]">
          <div className="order-2 flex flex-col justify-center p-5 md:order-1 md:p-8">
            <p className="eyebrow text-muted">seu guardião · classe de cuidado</p>
            <h2 className="font-display mt-2 text-[2.6rem] leading-none text-ink md:text-[3.25rem]">{guardian.name}</h2>
            <p className="mt-1 text-sm font-bold text-muted">{guardian.title}</p>
            <p className="mt-2 text-sm font-semibold text-muted">Lv. {String(level).padStart(2, "0")} <span className="px-1">·</span> {totalXp.toLocaleString("pt-BR")} exp</p>
            <p className="mt-3 max-w-sm font-display text-sm italic text-[#5b5a58]">“{guardian.motto}”</p>

            <div className="mt-6">
              <div
                className="h-[15px] overflow-hidden rounded-full border-2 border-black bg-[#f8f6f1] p-[2px]"
                role="progressbar"
                aria-label="Progresso até o próximo nível"
                aria-valuenow={Math.round(xpProgress)}
                aria-valuemin={0}
                aria-valuemax={100}
              >
                <div className="h-full rounded-full bg-black transition-all duration-700" style={{ width: `${xpProgress}%` }} />
              </div>
              <div className="mt-2 flex justify-between text-[0.65rem] font-bold uppercase tracking-wide text-muted">
                <span>{levelStartXp.toLocaleString("pt-BR")} exp</span>
                <span>{nextLevelXp.toLocaleString("pt-BR")} exp</span>
              </div>
            </div>

            <button
              className="btn btn-primary mt-5 w-full sm:max-w-[320px]"
              onClick={() => (todayCheckin ? go("respirar", { autoStart: true }) : go("checkin"))}
              title="Faça uma pausa ou um check-in para cuidar de si"
            >
              <Sparkles size={16} /> {todayCheckin ? "AUMENTAR NÍVEL" : "COMEÇAR A JORNADA"} <Sparkles size={16} />
            </button>
            <p className="mt-2 text-center text-[0.68rem] text-muted sm:max-w-[320px]">Check-ins, pausas e textos rendem experiência.</p>
          </div>

          <div className="relative order-1 flex min-h-[250px] items-center justify-center overflow-hidden border-b-2 border-black bg-[#f7f5ef] px-3 py-3 md:order-2 md:min-h-[330px] md:border-b-0 md:border-l-2">
            <div className="pointer-events-none absolute inset-0 opacity-45" aria-hidden="true">
              <span className="absolute top-[15%] left-[14%] h-20 w-20 rounded-full border border-dashed border-black" />
              <span className="absolute right-[9%] bottom-[10%] h-28 w-28 rounded-full border border-black" />
              <span className="absolute top-[20%] right-[15%] h-8 w-8 rotate-45 border-2 border-black" />
            </div>
            <div className="animate-float relative z-10 overflow-hidden rounded-[18px] border-2 border-black bg-[#e7e4de] p-2 shadow-[5px_5px_0_#171717]">
              <GuardianPortrait guardian={guardian.key} className="h-[185px] w-[185px] sm:h-[215px] sm:w-[215px]" />
            </div>
            <span className="absolute top-4 right-5 rounded-full border-2 border-black bg-[#f4f1eb] px-3 py-1 text-[0.62rem] font-black uppercase tracking-[0.12em]">seu guardião</span>
          </div>
        </div>

        <div className="grid grid-cols-3 border-t-2 border-black bg-[#e4e1db]">
          <button className="group flex flex-col items-center gap-2 border-r-2 border-black px-2 py-4 transition hover:bg-[#d7d4ce]" onClick={() => go("checkin")}>
            <span className="flex h-[58px] w-[58px] items-center justify-center rounded-full border-2 border-black bg-[#f8f6f1] text-black transition group-hover:-translate-y-1 group-hover:shadow-[3px_3px_0_#171717]"><HeartPulse size={25} strokeWidth={2.1} /></span>
            <span className="text-[0.65rem] font-black uppercase tracking-wide">Check-in</span>
          </button>
          <button className="group flex flex-col items-center gap-2 border-r-2 border-black px-2 py-4 transition hover:bg-[#d7d4ce]" onClick={() => go("respirar", { autoStart: true })}>
            <span className="flex h-[58px] w-[58px] items-center justify-center rounded-full border-2 border-black bg-[#f8f6f1] text-black transition group-hover:-translate-y-1 group-hover:shadow-[3px_3px_0_#171717]"><FlaskConical size={25} strokeWidth={2} /></span>
            <span className="text-[0.65rem] font-black uppercase tracking-wide">Poção de ar</span>
          </button>
          <button className="group flex flex-col items-center gap-2 px-2 py-4 transition hover:bg-[#d7d4ce]" onClick={() => go("ancoras")}>
            <span className="flex h-[58px] w-[58px] items-center justify-center rounded-full border-2 border-black bg-[#f8f6f1] text-black transition group-hover:-translate-y-1 group-hover:shadow-[3px_3px_0_#171717]"><KeyRound size={25} strokeWidth={2} /></span>
            <span className="text-[0.65rem] font-black uppercase tracking-wide">Âncoras</span>
          </button>
        </div>
      </section>

      <section aria-labelledby="guardian-guild-title" className="space-y-3">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="eyebrow mb-1 text-sage">quatro jeitos de seguir</p>
            <h2 id="guardian-guild-title" className="font-display text-[1.55rem] text-ink">Escolha seu guardião</h2>
            <p className="mt-1 text-sm text-muted">Você pode trocar de personagem sempre que quiser.</p>
          </div>
          <span className="rounded-full border border-black bg-[#e4e1db] px-3 py-1.5 text-[0.62rem] font-black uppercase tracking-[.12em]">{guardian.name} selecionado</span>
        </div>
        <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
          {GUARDIANS.map((member) => {
            const isSelected = member.key === guardian.key;
            return (
              <button
                key={member.key}
                type="button"
                onClick={() => void chooseGuardian(member.key)}
                disabled={busy}
                aria-pressed={isSelected}
                className={`relative flex items-center gap-3 overflow-hidden rounded-[17px] border-2 border-black p-3 text-left shadow-[3px_3px_0_#171717] transition hover:-translate-y-0.5 disabled:cursor-wait disabled:opacity-70 ${isSelected ? "bg-[#d8d5cf]" : "bg-[#f4f1eb]"}`}
              >
                <GuardianPortrait guardian={member.key} className="h-[66px] w-[66px] shrink-0 border border-black" />
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="font-display text-base leading-tight text-ink">{member.name}</span>
                    {isSelected && <span className="flex items-center gap-0.5 rounded-full bg-black px-1.5 py-0.5 text-[0.52rem] font-black uppercase tracking-wide text-white"><Check size={9} /> selecionado</span>}
                  </div>
                  <p className="mt-1 line-clamp-1 text-[0.65rem] font-bold text-muted">{member.title}</p>
                  <p className="mt-1 line-clamp-2 text-[0.66rem] leading-snug text-[#5b5a58]">“{member.motto}”</p>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      <div className="grid gap-5 lg:grid-cols-12">
        <Card className="lg:col-span-7">
          {todayCheckin ? (
            <>
              <div className="flex items-center justify-between">
                <p className="eyebrow text-sage">check-in de hoje</p>
                <span className="text-xs text-muted">{formatDay(todayCheckin.day, { day: "2-digit", month: "long" })}</span>
              </div>
              <div className="mt-5 flex flex-wrap items-center gap-4">
                <MoodDot value={todayCheckin.mood} size={58} />
                <div>
                  <p className="font-display text-2xl text-ink">Me sentindo {moodInfo(todayCheckin.mood).label.toLowerCase()}</p>
                  <p className="mt-1 text-sm text-muted">Energia {todayCheckin.energy} de 5 · obrigado por nomear isso.</p>
                </div>
              </div>
              {todayCheckin.note && <p className="mt-5 rounded-xl border border-black bg-[#e5e2dc] px-4 py-3 text-sm leading-relaxed text-[#343330]">“{todayCheckin.note}”</p>}
              {todayCheckin.tags.length > 0 && (
                <div className="mt-4 flex flex-wrap gap-2">
                  {todayCheckin.tags.map((tag) => <span key={tag} className="rounded-full border border-black bg-[#f4f1eb] px-3 py-1 text-xs font-semibold text-ink">{tag}</span>)}
                </div>
              )}
              <button className="btn btn-soft mt-6" onClick={() => go("checkin")}>Revisar check-in</button>
            </>
          ) : (
            <>
              <p className="eyebrow text-sage">missão rápida · 01</p>
              <h3 className="font-display mt-3 text-[1.6rem] text-ink">Como está o seu mar hoje?</h3>
              <p className="mt-2 text-sm text-muted">Escolha o que mais se parece com agora. Não precisa acertar.</p>
              <div className="mt-6 grid grid-cols-5 gap-2">
                {[1, 2, 3, 4, 5].map((value) => {
                  const mood = moodInfo(value);
                  return (
                    <button key={value} onClick={() => quickMood(value)} className="group flex flex-col items-center gap-2 rounded-xl border-2 border-black bg-[#f8f6f1] px-1 py-3 transition hover:-translate-y-1 hover:shadow-[3px_3px_0_#171717]" title={mood.label}>
                      <span className="flex h-10 w-10 items-center justify-center rounded-full border border-black bg-[#e0ddd7] text-black transition group-hover:scale-110"><MoodIcon value={value} size={21} /></span>
                      <span className="text-[0.65rem] font-bold text-muted md:text-xs">{mood.short}</span>
                    </button>
                  );
                })}
              </div>
              <p className="mt-4 text-xs text-muted">Ao escolher, você completa o registro com energia e contexto.</p>
            </>
          )}
        </Card>

        <div className="relative overflow-hidden rounded-[19px] border-2 border-black bg-[#d8d5cf] p-6 shadow-[4px_4px_0_#171717] lg:col-span-5">
          <div className="absolute -right-10 -bottom-14 h-52 w-52 rounded-full border-2 border-black/30" />
          <div className="absolute -right-2 -bottom-6 h-36 w-36 rounded-full border-2 border-black/30" />
          <div className="relative z-10">
            <p className="eyebrow text-muted">item de recuperação</p>
            <h3 className="font-display mt-3 text-[1.6rem] leading-tight text-ink">Algumas respirações mudam o tom do dia.</h3>
            <p className="mt-2 max-w-xs text-sm leading-relaxed text-[#5f5d59]">Um ciclo de cada vez, com um ritmo visível para o corpo seguir.</p>
            <div className="mt-6 flex flex-wrap items-center gap-3">
              <button className="btn btn-primary" onClick={() => go("respirar", { autoStart: true })}><Wind size={16} /> Respirar agora</button>
              <span className="text-xs font-semibold text-[#5f5d59]">{minutes} min de pausa</span>
            </div>
          </div>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <div className="card card-hover flex items-center gap-4 p-5">
          <span className="flex h-12 w-12 items-center justify-center rounded-xl border-2 border-black bg-[#e3e0da] text-black"><Sparkles size={22} /></span>
          <div><p className="font-display text-2xl text-ink">{streak} {streak === 1 ? "dia" : "dias"}</p><p className="text-xs text-muted">sequência de presença</p></div>
        </div>
        <div className="card card-hover flex items-center gap-4 p-5">
          <span className="flex h-12 w-12 items-center justify-center rounded-xl border-2 border-black bg-[#e3e0da] text-black"><HeartHandshake size={22} /></span>
          <div><p className="font-display text-2xl text-ink">{state.checkins.length}</p><p className="text-xs text-muted">check-ins registrados</p></div>
        </div>
        <div className="card card-hover flex items-center gap-4 p-5">
          <span className="flex h-12 w-12 items-center justify-center rounded-xl border-2 border-black bg-[#e3e0da] text-black"><Wind size={22} /></span>
          <div><p className="font-display text-2xl text-ink">{avgMood}</p><p className="text-xs text-muted">humor médio (1 a 5)</p></div>
        </div>
      </div>

      <div className="grid gap-5 lg:grid-cols-12">
        <Card className="lg:col-span-8">
          <div className="mb-3 flex items-start justify-between gap-3">
            <div><p className="eyebrow mb-2 text-sage">seu mapa de missão</p><h3 className="font-display text-xl text-ink">Humor nos últimos 14 dias</h3></div>
            <button className="flex shrink-0 items-center gap-1 text-xs font-bold uppercase tracking-wide text-sage hover:underline" onClick={() => go("insights")}>Insights <ArrowRight size={14} /></button>
          </div>
          <MoodChart checkins={state.checkins} today={today} />
          <div className="mt-2 flex flex-wrap items-center gap-4 text-xs text-muted"><span className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-full bg-black" /> humor do dia</span><span>1 = tempestade · 5 = radiante</span></div>
        </Card>

        <Card className="lg:col-span-4">
          <div className="mb-4 flex items-center justify-between"><p className="eyebrow text-sage">diário de bordo</p><BookOpen size={16} className="text-muted" /></div>
          {state.journal.length ? (
            <div className="space-y-4">
              {state.journal.slice(0, 2).map((entry) => (
                <button key={entry.id} className="block w-full text-left" onClick={() => go("diario")}>
                  <p className="text-[0.7rem] font-bold uppercase tracking-wider text-muted">{formatDay(entry.day, { day: "2-digit", month: "long", year: "numeric" })}</p>
                  <p className="font-display mt-1 text-base text-ink">{entry.prompt ?? "Escrita livre"}</p>
                  <p className="mt-1 line-clamp-2 text-sm leading-relaxed text-muted">{entry.body}</p>
                  <span className="mt-3 block h-px bg-black/20" />
                </button>
              ))}
            </div>
          ) : <p className="text-sm leading-relaxed text-muted">Ainda não há textos por aqui. Escrever pode soltar um pouco o peso.</p>}
          <button className="btn btn-soft mt-5 w-full" onClick={() => go("diario")}><PenLine size={15} /> Escrever no diário</button>
        </Card>
      </div>

      <div className="grid gap-5 md:grid-cols-2">
        <button className="card card-hover flex items-center gap-4 p-5 text-left" onClick={() => go("respirar")}>
          <span className="flex h-12 w-12 items-center justify-center rounded-xl border-2 border-black bg-[#e3e0da] text-black"><LifeBuoy size={22} /></span>
          <span><span className="font-display block text-lg text-ink">Missão 5 · 4 · 3 · 2 · 1</span><span className="text-sm text-muted">Volte ao presente pelos cinco sentidos.</span></span>
          <ArrowRight size={18} className="ml-auto shrink-0 text-black" />
        </button>
        <div className="card flex items-center gap-4 p-5">
          <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border-2 border-black bg-[#e3e0da] text-black"><HeartHandshake size={22} /></span>
          <div><p className="font-display text-lg text-ink">Você não precisa dar conta sozinho</p><p className="text-sm leading-relaxed text-muted">Em momentos de crise, o <a href="https://www.cvv.org.br/" target="_blank" rel="noreferrer" className="font-bold text-ink underline">CVV</a> atende gratuitamente pelo <strong>188</strong>, 24h.</p></div>
        </div>
      </div>

      <p className="pb-2 text-center text-xs leading-relaxed text-[#777570]">O Âncora é um espaço de autocuidado e não substitui acompanhamento profissional de saúde mental.</p>
    </div>
  );
}
