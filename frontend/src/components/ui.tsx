"use client";

import { Cloud, CloudRain, Smile, Sun, Wind, type LucideIcon } from "lucide-react";
import type { ReactNode } from "react";
import { formatDay, moodInfo, shiftDay, type Checkin } from "@/lib/types";

const MOOD_ICONS: Record<number, LucideIcon> = {
  1: CloudRain,
  2: Wind,
  3: Cloud,
  4: Smile,
  5: Sun,
};

export function MoodIcon({ value, size = 20 }: { value: number; size?: number }) {
  const Icon = MOOD_ICONS[value] ?? Cloud;
  return <Icon size={size} strokeWidth={1.8} />;
}

export function MoodDot({ value, size = 34 }: { value: number; size?: number }) {
  const mood = moodInfo(value);
  return (
    <span
      className="inline-flex shrink-0 items-center justify-center rounded-full"
      style={{ width: size, height: size, background: mood.soft, color: mood.color }}
    >
      <MoodIcon value={value} size={Math.round(size * 0.52)} />
    </span>
  );
}

export function SectionHeader({
  eyebrow,
  title,
  description,
  action,
}: {
  eyebrow?: string;
  title: string;
  description?: string;
  action?: ReactNode;
}) {
  return (
    <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
      <div>
        {eyebrow && <p className="eyebrow mb-2 text-sage">{eyebrow}</p>}
        <h2 className="font-display text-[1.7rem] leading-tight text-ink md:text-[2rem]">{title}</h2>
        {description && <p className="mt-1.5 max-w-xl text-sm text-muted">{description}</p>}
      </div>
      {action}
    </div>
  );
}

export function Card({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <div className={`card p-5 md:p-6 ${className}`}>{children}</div>;
}

export function Stat({ label, value, hint }: { label: string; value: string | number; hint?: string }) {
  return (
    <div className="rounded-2xl border border-line bg-cream/80 px-4 py-4">
      <p className="eyebrow mb-2 text-muted">{label}</p>
      <p className="font-display text-3xl leading-none text-ink">{value}</p>
      {hint && <p className="mt-2 text-xs text-muted">{hint}</p>}
    </div>
  );
}

export function EmptyState({
  icon,
  title,
  description,
  action,
}: {
  icon: ReactNode;
  title: string;
  description: string;
  action?: ReactNode;
}) {
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-line bg-[#fbf9f3] px-6 py-10 text-center">
      <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-[#e9f0ea] text-sage">
        {icon}
      </div>
      <p className="font-display text-lg text-ink">{title}</p>
      <p className="mt-1 max-w-sm text-sm text-muted">{description}</p>
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}

export function HeroWaves() {
  return (
    <svg className="hero-waves" viewBox="0 0 800 300" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <defs>
        <linearGradient id="waveGrad" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#8fc1ae" stopOpacity="0.5" />
          <stop offset="100%" stopColor="#8fc1ae" stopOpacity="0" />
        </linearGradient>
      </defs>
      {[0, 1, 2, 3, 4].map((i) => (
        <path
          key={i}
          d={`M -20 ${110 + i * 34} C 160 ${60 + i * 34}, 300 ${160 + i * 34}, 480 ${105 + i * 34} S 720 ${55 + i * 34}, 840 ${110 + i * 34}`}
          fill="none"
          stroke="url(#waveGrad)"
          strokeWidth="1.4"
        />
      ))}
      <circle cx="700" cy="58" r="86" fill="#9ecab6" opacity="0.08" />
      <circle cx="120" cy="245" r="120" fill="#9ecab6" opacity="0.06" />
    </svg>
  );
}

export function MoodChart({ checkins, today, days = 14 }: { checkins: Checkin[]; today: string; days?: number }) {
  const series = Array.from({ length: days }, (_, i) => {
    const day = shiftDay(today, i - (days - 1));
    const found = checkins.find((c) => c.day === day);
    return { day, mood: found?.mood ?? null };
  });
  const width = 700;
  const height = 210;
  const left = 34;
  const right = 12;
  const top = 18;
  const bottom = 34;
  const plotHeight = height - top - bottom;
  const x = (i: number) => left + (i * (width - left - right)) / Math.max(1, days - 1);
  const y = (mood: number) => top + plotHeight - ((mood - 1) / 4) * plotHeight;

  const segments: { points: { x: number; y: number; day: string; mood: number }[] }[] = [];
  let current: { x: number; y: number; day: string; mood: number }[] = [];
  series.forEach((item, i) => {
    if (item.mood === null) {
      if (current.length) segments.push({ points: current });
      current = [];
    } else {
      current.push({ x: x(i), y: y(item.mood), day: item.day, mood: item.mood });
    }
  });
  if (current.length) segments.push({ points: current });

  return (
    <div className="w-full overflow-hidden">
      <svg viewBox={`0 0 ${width} ${height}`} className="h-auto w-full" role="img" aria-label="Evolução do humor nos últimos 14 dias">
        <defs>
          <linearGradient id="chartFill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#5f9785" stopOpacity="0.24" />
            <stop offset="100%" stopColor="#5f9785" stopOpacity="0" />
          </linearGradient>
        </defs>
        {[1, 2, 3, 4, 5].map((mood) => (
          <g key={mood}>
            <line x1={left} x2={width - right} y1={y(mood)} y2={y(mood)} stroke="#eae5d9" strokeWidth="1" strokeDasharray="4 6" />
            <text x="6" y={y(mood) + 4} fontSize="11" fill="#a8b0a8">{mood}</text>
          </g>
        ))}
        {segments.map((segment, index) => {
          const points = segment.points;
          const line = points.map((p) => `${p.x},${p.y}`).join(" ");
          const area = `${left},${top + plotHeight} ${line} ${points[points.length - 1].x},${top + plotHeight}`;
          return (
            <g key={index}>
              {points.length > 1 && <polygon points={area} fill="url(#chartFill)" />}
              {points.length > 1 && <polyline points={line} fill="none" stroke="#4e8b76" strokeWidth="2.6" strokeLinejoin="round" strokeLinecap="round" />}
              {points.map((p) => (
                <g key={p.day}>
                  <circle cx={p.x} cy={p.y} r="5.5" fill="#fffdf9" stroke={moodInfo(p.mood).color} strokeWidth="2.5" />
                  <title>{`${formatDay(p.day, { day: "2-digit", month: "long" })}: ${moodInfo(p.mood).label}`}</title>
                </g>
              ))}
            </g>
          );
        })}
        {series.map((item, i) =>
          i % 3 === 0 || i === days - 1 ? (
            <text key={item.day} x={x(i)} y={height - 10} fontSize="11" textAnchor={i === 0 ? "start" : i === days - 1 ? "end" : "middle"} fill="#98a39b">
              {formatDay(item.day)}
            </text>
          ) : null,
        )}
      </svg>
    </div>
  );
}
