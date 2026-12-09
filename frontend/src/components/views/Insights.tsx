"use client";

import { BarChart3, Flame, HeartPulse, TrendingUp, Wind } from "lucide-react";
import { useMemo, useState } from "react";
import { useApp } from "@/components/AppContext";
import { Card, MoodChart, SectionHeader } from "@/components/ui";
import { computeStreak, formatDay, moodInfo, shiftDay } from "@/lib/types";

export function Insights() {
  const { state, today } = useApp();
  const [range, setRange] = useState(14);
  const streak = computeStreak(state.checkins, today);
  const avg = state.checkins.length ? state.checkins.reduce((sum, c) => sum + c.mood, 0) / state.checkins.length : 0;
  const avgEnergy = state.checkins.length ? state.checkins.reduce((sum, c) => sum + c.energy, 0) / state.checkins.length : 0;
  const minutes = Math.round(state.sessions.reduce((sum, s) => sum + s.seconds, 0) / 60);

  const distribution = [1, 2, 3, 4, 5].map((value) => ({
    value,
    count: state.checkins.filter((c) => c.mood === value).length,
  }));
  const maxCount = Math.max(1, ...distribution.map((d) => d.count));

  const tagCounts = useMemo(() => {
    const map = new Map<string, number>();
    state.checkins.forEach((c) => c.tags.forEach((tag) => map.set(tag, (map.get(tag) ?? 0) + 1)));
    return [...map.entries()].sort((a, b) => b[1] - a[1]).slice(0, 6);
  }, [state.checkins]);

  const calendar = Array.from({ length: 28 }, (_, i) => {
    const day = shiftDay(today, i - 27);
    return { day, checkin: state.checkins.find((c) => c.day === day) };
  });

  const commonMood = distribution.reduce((best, item) => (item.count > best.count ? item : best), distribution[0]);
  const bestDay = [...state.checkins].sort((a, b) => b.mood - a.mood)[0];
  const lowEnergy = state.checkins.filter((c) => c.energy <= 2).length;

  return (
    <div className="space-y-6">
      <SectionHeader
        eyebrow="olhando com carinho"
        title="Seus insights"
        description="Não é uma avaliação, é um mapa. Pequenos padrões ajudam a entender o que você precisa."
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="card card-hover p-5">
          <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-xl bg-[#f9e8dd] text-clay"><Flame size={19} /></div>
          <p className="eyebrow text-muted">sequência atual</p>
          <p className="font-display mt-2 text-3xl text-ink">{streak} {streak === 1 ? "dia" : "dias"}</p>
          <p className="mt-2 text-xs text-muted">dias seguidos com check-in</p>
        </div>
        <div className="card card-hover p-5">
          <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-xl bg-[#e7ecf4] text-[#6a80a1]"><HeartPulse size={19} /></div>
          <p className="eyebrow text-muted">humor médio</p>
          <p className="font-display mt-2 text-3xl text-ink">{avg ? avg.toFixed(1).replace(".", ",") : "—"}</p>
          <p className="mt-2 text-xs text-muted">numa escala de 1 a 5</p>
        </div>
        <div className="card card-hover p-5">
          <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-xl bg-[#e8f1eb] text-sage"><Wind size={19} /></div>
          <p className="eyebrow text-muted">pausas respiradas</p>
          <p className="font-display mt-2 text-3xl text-ink">{minutes} min</p>
          <p className="mt-2 text-xs text-muted">{state.sessions.length} sessões registradas</p>
        </div>
        <div className="card card-hover p-5">
          <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-xl bg-[#f6efdb] text-[#8a7134]"><TrendingUp size={19} /></div>
          <p className="eyebrow text-muted">energia média</p>
          <p className="font-display mt-2 text-3xl text-ink">{avgEnergy ? avgEnergy.toFixed(1).replace(".", ",") : "—"}</p>
          <p className="mt-2 text-xs text-muted">{state.checkins.length} check-ins no total</p>
        </div>
      </div>

      <Card>
        <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
          <div>
            <p className="eyebrow mb-2 text-sage">linha do tempo</p>
            <h3 className="font-display text-xl text-ink">Como o humor foi mudando</h3>
          </div>
          <div className="flex gap-2">
            {[14, 30].map((value) => (
              <button key={value} className={`chip ${range === value ? "chip-active" : ""}`} onClick={() => setRange(value)}>{value} dias</button>
            ))}
          </div>
        </div>
        <MoodChart checkins={state.checkins} today={today} days={range} />
      </Card>

      <div className="grid gap-5 lg:grid-cols-12">
        <Card className="lg:col-span-7">
          <p className="eyebrow text-sage">presença</p>
          <h3 className="font-display mt-2 text-xl text-ink">Últimos 28 dias</h3>
          <p className="mt-1 text-sm text-muted">Cada quadrado é um dia. A cor mostra o humor registrado.</p>
          <div className="mt-5 grid grid-cols-7 gap-2">
            {calendar.map(({ day, checkin }) => (
              <div
                key={day}
                title={`${formatDay(day, { day: "2-digit", month: "long" })}${checkin ? ` · ${moodInfo(checkin.mood).label}` : " · sem registro"}`}
                className="flex aspect-square items-center justify-center rounded-lg border text-[0.6rem] font-semibold"
                style={{
                  background: checkin ? moodInfo(checkin.mood).soft : "#f6f3eb",
                  borderColor: checkin ? moodInfo(checkin.mood).color + "55" : "#eae5d9",
                  color: checkin ? moodInfo(checkin.mood).color : "#b8beb6",
                }}
              >
                {Number(day.slice(-2))}
              </div>
            ))}
          </div>
          <div className="mt-4 flex flex-wrap items-center gap-3 text-xs text-muted">
            <span>sem registro</span>
            {[1, 2, 3, 4, 5].map((value) => (
              <span key={value} className="flex items-center gap-1"><span className="h-3 w-3 rounded-sm" style={{ background: moodInfo(value).soft, border: `1px solid ${moodInfo(value).color}` }} />{moodInfo(value).short}</span>
            ))}
          </div>
        </Card>

        <Card className="lg:col-span-5">
          <p className="eyebrow text-sage">distribuição</p>
          <h3 className="font-display mt-2 text-xl text-ink">Seus humores</h3>
          <div className="mt-5 space-y-3.5">
            {distribution.map((item) => (
              <div key={item.value} className="flex items-center gap-3">
                <span className="w-20 shrink-0 text-xs text-muted">{moodInfo(item.value).label}</span>
                <div className="h-3 flex-1 overflow-hidden rounded-full bg-[#f1ede3]">
                  <div className="h-full rounded-full transition-all" style={{ width: `${(item.count / maxCount) * 100}%`, background: moodInfo(item.value).color }} />
                </div>
                <span className="w-5 text-right text-xs font-semibold text-ink">{item.count}</span>
              </div>
            ))}
          </div>
          <div className="divider my-5" />
          <p className="eyebrow text-sage">contextos frequentes</p>
          <div className="mt-4 space-y-2.5">
            {tagCounts.length ? tagCounts.map(([tag, count]) => (
              <div key={tag} className="flex items-center gap-3">
                <span className="w-24 shrink-0 text-xs text-[#5d6a63]">{tag}</span>
                <div className="h-2 flex-1 overflow-hidden rounded-full bg-[#f1ede3]"><div className="h-full rounded-full bg-[#7ba997]" style={{ width: `${(count / tagCounts[0][1]) * 100}%` }} /></div>
                <span className="w-5 text-right text-xs text-muted">{count}</span>
              </div>
            )) : <p className="text-sm text-muted">Marque contextos no check-in para vê-los aqui.</p>}
          </div>
        </Card>
      </div>

      <div className="rounded-[24px] border border-[#d7e4da] bg-[#eaf2ea] p-6 md:p-8">
        <div className="flex items-center gap-2"><BarChart3 size={18} className="text-sage" /><p className="eyebrow text-sage">um resumo em palavras</p></div>
        <div className="mt-4 grid gap-4 md:grid-cols-3">
          <div><p className="font-display text-lg text-ink">O que mais aparece</p><p className="mt-1.5 text-sm leading-relaxed text-[#5f7268]">{state.checkins.length ? `O humor “${moodInfo(commonMood.value).label.toLowerCase()}” foi o mais registrado, em ${commonMood.count} ${commonMood.count === 1 ? "dia" : "dias"}.` : "Ainda não há registros suficientes."}</p></div>
          <div><p className="font-display text-lg text-ink">Um dia bom para lembrar</p><p className="mt-1.5 text-sm leading-relaxed text-[#5f7268]">{bestDay ? `Em ${formatDay(bestDay.day, { day: "2-digit", month: "long" })}, você se sentiu ${moodInfo(bestDay.mood).label.toLowerCase()}. Guarde o que ajudou naquele dia.` : "Seus melhores dias ainda vão aparecer aqui."}</p></div>
          <div><p className="font-display text-lg text-ink">Um convite</p><p className="mt-1.5 text-sm leading-relaxed text-[#5f7268]">{lowEnergy > 0 ? `Você registrou energia baixa em ${lowEnergy} ${lowEnergy === 1 ? "dia" : "dias"}. Talvez esses dias peçam menos cobrança e mais pausa.` : "Observe os dias de energia baixa com curiosidade, não com cobrança."}</p></div>
        </div>
      </div>
    </div>
  );
}
