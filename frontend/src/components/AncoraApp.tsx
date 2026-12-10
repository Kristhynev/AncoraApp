"use client";

import {
  Anchor,
  BarChart3,
  BatteryLow,
  BookOpen,
  HeartHandshake,
  HeartPulse,
  Home,
  Info,
  ListChecks,
  LogOut,
  MessageCircle,
  Palette,
  PhoneCall,
  Sparkles,
  UserRound,
  Wind,
  X,
  type LucideIcon,
} from "lucide-react";
import { useCallback, useEffect, useState, type CSSProperties } from "react";
import { AnchorLogo } from "@/components/AnchorLogo";
import { AppContext, type AppContextValue } from "@/components/AppContext";
import { Anchors } from "@/components/views/Anchors";
import { Appearance } from "@/components/views/Appearance";
import { Breathe } from "@/components/views/Breathe";
import { Checkin } from "@/components/views/Checkin";
import { Help } from "@/components/views/Help";
import { Home as HomeView } from "@/components/views/Home";
import { Insights } from "@/components/views/Insights";
import { Journal } from "@/components/views/Journal";
import { LowEnergyHome } from "@/components/views/LowEnergyHome";
import { MicroActions } from "@/components/views/MicroActions";
import { Contacts } from "@/components/views/Contacts";
import { Chat } from "@/components/views/Chat";
import { EmergencyButton } from "@/components/EmergencyButton";
import { apiFetch, appHomeUrl } from "@/lib/api";
import { Profile } from "@/components/views/Profile";
import type { GuardianKey } from "@/lib/guardians";
import { accentInfo, dayToDate, formatLongDate, localDay, type AccentKey, type AppState, type ViewKey } from "@/lib/types";

const FULL_NAV: { key: ViewKey; label: string; icon: LucideIcon }[] = [
  { key: "hoje", label: "Hoje", icon: Home },
  { key: "checkin", label: "Check-in", icon: HeartPulse },
  { key: "respirar", label: "Respirar", icon: Wind },
  { key: "diario", label: "Diário", icon: BookOpen },
  { key: "ancoras", label: "Âncoras", icon: Anchor },
  { key: "insights", label: "Insights", icon: BarChart3 },
  { key: "chat", label: "Chat", icon: MessageCircle },
  { key: "contatos", label: "Contatos", icon: PhoneCall },
  { key: "aparencia", label: "Aparência", icon: Palette },
  { key: "perfil", label: "Perfil", icon: UserRound },
];

const LOW_NAV: { key: ViewKey; label: string; icon: LucideIcon }[] = [
  { key: "respirar", label: "Respirar", icon: Wind },
  { key: "ajuda", label: "Buscar ajuda", icon: HeartHandshake },
  { key: "diario", label: "Diário", icon: BookOpen },
  { key: "microacoes", label: "Microações", icon: ListChecks },
  { key: "chat", label: "Chat", icon: MessageCircle },
  { key: "contatos", label: "Contatos", icon: PhoneCall },
  { key: "perfil", label: "Perfil", icon: UserRound },
];

export function AncoraApp({
  initialState,
  initialDay,
  user,
}: {
  initialState: AppState;
  initialDay: string;
  user: { id: number; name: string; email: string; accent: string; lowEnergy: boolean; guardian: GuardianKey };
}) {
  const [account, setAccount] = useState({ name: user.name, email: user.email });
  const [state, setState] = useState<AppState>(initialState);
  const [today, setToday] = useState(initialDay);
  const [view, setView] = useState<ViewKey>(user.lowEnergy ? "baixa-energia" : "hoje");
  const [prefillMood, setPrefillMood] = useState<number | null>(null);
  const [autoStart, setAutoStart] = useState(false);
  const [accent, setAccent] = useState<AccentKey>(accentInfo(user.accent).key);
  const [lowEnergy, setLowEnergy] = useState(user.lowEnergy);
  const [guardian, setGuardian] = useState<GuardianKey>(user.guardian);
  const [busy, setBusy] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const [showSamples, setShowSamples] = useState(true);

  useEffect(() => {
    const timer = window.setInterval(() => {
      const currentDay = localDay();
      setToday((previous) => (previous === currentDay ? previous : currentDay));
    }, 60_000);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), 3800);
    return () => window.clearTimeout(timer);
  }, [toast]);

  const notify = useCallback((message: string) => setToast(message), []);

  const refresh = useCallback(async () => {
    const response = await apiFetch("/api/state", { cache: "no-store" });
    if (!response.ok) throw new Error("Falha ao recarregar");
    const data: AppState = await response.json();
    setState(data);
  }, []);

  const action = useCallback<AppContextValue["action"]>(
    async (url, init, message) => {
      setBusy(true);
      try {
        const response = await apiFetch(url, {
          ...init,
          headers: { "Content-Type": "application/json", ...(init.headers ?? {}) },
        });
        if (!response.ok) throw new Error("Falha na operação");
        await refresh();
        notify(message);
        return true;
      } catch (error) {
        console.error(error);
        notify("Não foi possível salvar agora. Tente de novo em instantes.");
        return false;
      } finally {
        setBusy(false);
      }
    },
    [refresh, notify],
  );

  const go = useCallback<AppContextValue["go"]>((next, options) => {
    setView(next);
    setPrefillMood(options?.prefillMood ?? null);
    setAutoStart(options?.autoStart ?? false);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, []);

  const quickMood = useCallback((mood: number) => go("checkin", { prefillMood: mood }), [go]);

  const hasSamples =
    state.checkins.some((item) => item.isSample) ||
    state.journal.some((item) => item.isSample) ||
    state.anchors.some((item) => item.isSample) ||
    state.sessions.some((item) => item.isSample);

  const contextValue: AppContextValue = {
    state,
    today,
    view,
    go,
    prefillMood,
    autoStart,
    accent,
    setAccent,
    lowEnergy,
    setLowEnergy,
    guardian,
    setGuardian,
    quickMood,
    action,
    busy,
    notify,
  };

  const navItems = lowEnergy ? LOW_NAV : FULL_NAV;
  const currentLabel = navItems.find((item) => item.key === view)?.label ?? (lowEnergy ? "Baixa energia" : "Hoje");

  async function logout() {
    try {
      const response = await apiFetch("/api/auth/logout", { method: "POST" });
      if (!response.ok) throw new Error("Falha ao sair");
      window.location.replace(appHomeUrl());
    } catch {
      notify("Não foi possível encerrar a sessão.");
    }
  }

  async function toggleLowEnergy() {
    const next = !lowEnergy;
    setLowEnergy(next);
    go(next ? "baixa-energia" : "hoje");
    const ok = await action("/api/preferences", {
      method: "PATCH",
      body: JSON.stringify({ lowEnergy: next }),
    }, next ? "Modo baixa energia ativado." : "Modo completo ativado.");
    if (!ok) {
      setLowEnergy(!next);
      go(!next ? "baixa-energia" : "hoje");
    }
  }

  return (
    <AppContext.Provider value={contextValue}>
      <div
        className="app-root min-h-screen"
        data-low-energy={lowEnergy}
        style={{ "--accent": accentInfo(accent).color } as CSSProperties}
      >
        <aside className="fixed inset-y-0 left-0 z-30 hidden w-[268px] flex-col overflow-y-auto border-r-2 border-black bg-[#171717] px-6 py-8 text-[#f2f4e9] lg:flex">
          <div className="flex items-center gap-3">
            <span className="flex h-11 w-11 items-center justify-center rounded-2xl border border-white bg-[#f4f1eb] text-black"><AnchorLogo className="h-7 w-7" /></span>
            <div><p className="font-display text-[1.6rem] leading-none">âncora</p><p className="mt-1 text-[0.65rem] tracking-wide text-[#c4c1ba]">um lugar para voltar a si</p></div>
          </div>

          <p className="eyebrow mt-11 mb-3 text-[#c4c1ba]">{lowEnergy ? "modo baixa energia" : "seu espaço"}</p>
          <nav className="space-y-1.5">
            {navItems.map(({ key, label, icon: Icon }) => (
              <button key={key} onClick={() => go(key)} aria-current={view === key ? "page" : undefined}
                className={`flex w-full items-center gap-3 rounded-2xl px-4 py-3 text-sm transition ${view === key ? "bg-white/12 font-semibold text-white shadow-[inset_3px_0_0_var(--accent)]" : "text-[#d0cec8] hover:bg-white/8 hover:text-white"}`}>
                <Icon size={18} strokeWidth={1.8} />{label}
                {view === key && <span className="ml-auto h-1.5 w-1.5 rounded-full bg-white" />}
              </button>
            ))}
          </nav>

          <button onClick={() => void toggleLowEnergy()} aria-pressed={lowEnergy}
            className="mt-5 flex items-center gap-3 rounded-2xl border border-white/35 px-4 py-3 text-left text-xs font-bold text-white transition hover:bg-white/10">
            <BatteryLow size={18} />
            <span>{lowEnergy ? "Voltar ao modo completo" : "Ativar baixa energia"}</span>
          </button>

          <div className="mt-auto pt-10">
            <div className="rounded-[22px] border border-white/20 bg-white/6 p-5">
              <Sparkles size={18} className="text-white" />
              <p className="font-display mt-3 text-[1.05rem] leading-snug">{lowEnergy ? "Só o essencial." : "Hoje, só um passo."}</p>
              <p className="mt-2 text-xs leading-relaxed text-[#d0cec8]">{lowEnergy ? "Respirar, pedir apoio, escrever ou escolher uma microação já basta." : "Um registro, uma respiração, uma pausa já é cuidado."}</p>
            </div>
            <div className="mt-5 flex items-center gap-2.5 rounded-xl border border-white/30 bg-white/5 px-3 py-2.5">
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#f4f1eb] text-black"><UserRound size={16} /></span>
              <div className="min-w-0 flex-1"><p className="truncate text-xs font-bold text-white">{account.name}</p><p className="truncate text-[0.62rem] text-[#c4c1ba]">{account.email.endsWith("@guest.ancora.invalid") ? "perfil temporário" : account.email}</p></div>
              <button onClick={() => void logout()} title="Sair da conta" className="rounded-lg p-2 text-white transition hover:bg-white/15"><LogOut size={16} /></button>
            </div>
            <p className="mt-3 text-center text-[0.62rem] tracking-wider text-[#aaa8a2]">feito para dias reais · {new Date().getFullYear()}</p>
          </div>
        </aside>

        <div className="lg:hidden">
          <header className="sticky top-0 z-30 flex items-center justify-between border-b-2 border-black bg-[#f4f1eb]/95 px-4 py-3.5 backdrop-blur">
            <div className="flex items-center gap-2.5">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl border border-black bg-[#f4f1eb] text-black"><AnchorLogo className="h-6 w-6" /></span>
              <div><p className="font-display text-xl leading-none">âncora</p><p className="mt-0.5 text-[0.6rem] text-muted">{currentLabel}</p></div>
            </div>
            <div className="flex items-center gap-1.5">
              {!lowEnergy && <button onClick={() => go("aparencia")} aria-label="Personalizar cores" title="Personalizar cores" className="rounded-full border border-black bg-[#f4f1eb] p-2 text-black"><Palette size={17} /></button>}
              <button onClick={() => void toggleLowEnergy()} aria-label={lowEnergy ? "Voltar ao modo completo" : "Ativar baixa energia"} title={lowEnergy ? "Modo completo" : "Baixa energia"}
                className={`rounded-full border border-black p-2 ${lowEnergy ? "bg-black text-white" : "bg-[#f4f1eb] text-black"}`}><BatteryLow size={17} /></button>
              <button onClick={() => go("perfil")} aria-label="Abrir perfil" title="Abrir perfil" className="rounded-full border border-black bg-[#f4f1eb] p-2 text-black"><UserRound size={16} /></button>
              <button onClick={() => void logout()} className="flex items-center gap-1 rounded-full border border-black bg-[#f4f1eb] px-2.5 py-2 text-[0.65rem] font-bold uppercase text-black" title={`Sair de ${account.name}`}><LogOut size={14} /> Sair</button>
            </div>
          </header>
        </div>

        <main className="px-3 pt-5 pb-28 sm:px-6 lg:ml-[268px] lg:px-10 lg:pt-9 lg:pb-14">
          <div className="app-canvas mx-auto max-w-[1180px]">
            {!lowEnergy && <div className="mb-6 hidden items-center justify-between border-b border-line/80 pb-4 lg:flex">
              <p className="text-xs text-muted"><span className="text-ink">Âncora</span> / {currentLabel} · {formatLongDate(dayToDate(today))}</p>
              <span className="flex items-center gap-2 text-xs text-muted"><span className="h-1.5 w-1.5 rounded-full bg-sage" /> seus registros ficam neste espaço</span>
            </div>}

            {account.email.endsWith("@guest.ancora.invalid") && <div className="mb-5 flex items-start gap-2 rounded-xl border-2 border-black bg-[#e4e1db] px-4 py-3 text-xs leading-relaxed text-ink"><Info size={15} className="mt-0.5 shrink-0" /><span><strong>Modo visitante.</strong> Este perfil temporário e seus registros serão apagados quando sair.</span></div>}

            {!lowEnergy && showSamples && hasSamples && (
              <div className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#e6dcc4] bg-[#faf4e4] px-4 py-3">
                <p className="flex items-center gap-2 text-xs leading-relaxed text-[#837350]"><Info size={15} className="shrink-0" />Alguns registros de exemplo aparecem para conhecer o Âncora. Apague quando quiser começar do zero.</p>
                <div className="flex gap-2"><button className="text-xs font-semibold text-[#837350] hover:underline" onClick={() => setShowSamples(false)}>Agora não</button><button className="rounded-full bg-[#e7d8b4] px-3 py-1.5 text-xs font-semibold text-[#5d5235] transition hover:bg-[#dcc9a0]" onClick={() => void action("/api/samples", { method: "DELETE" }, "Exemplos removidos. O espaço é todo seu.")}>Limpar exemplos</button></div>
              </div>
            )}

            <div key={view} className="animate-fade-up">
              {view === "hoje" && !lowEnergy && <HomeView />}
              {view === "baixa-energia" && lowEnergy && <LowEnergyHome />}
              {view === "checkin" && !lowEnergy && <Checkin />}
              {view === "respirar" && <Breathe />}
              {view === "ajuda" && lowEnergy && <Help />}
              {view === "diario" && <Journal />}
              {view === "microacoes" && lowEnergy && <MicroActions />}
              {view === "chat" && <Chat />}
              {view === "contatos" && <Contacts />}
              {view === "ancoras" && !lowEnergy && <Anchors />}
              {view === "insights" && !lowEnergy && <Insights />}
              {view === "aparencia" && !lowEnergy && <Appearance />}
              {view === "perfil" && <Profile user={account} onUserUpdated={setAccount} />}
            </div>
          </div>
        </main>

        <nav className="bottom-nav soft-scroll fixed bottom-0 left-0 right-0 z-40 flex items-center gap-1 overflow-x-auto px-2 py-2 backdrop-blur lg:hidden">
          {navItems.map(({ key, label, icon: Icon }) => (
            <button key={key} aria-current={view === key ? "page" : undefined} onClick={() => go(key)} className={`flex min-w-[64px] flex-1 flex-col items-center gap-1 rounded-2xl px-2 py-2 text-[0.65rem] transition ${view === key ? "bg-[#e8f1eb] font-semibold text-sage" : "text-muted"}`}>
              <Icon size={19} strokeWidth={1.8} />{label}
            </button>
          ))}
        </nav>

        {toast && <div className="animate-fade-up fixed right-5 bottom-24 z-50 flex max-w-[330px] items-center gap-3 rounded-2xl border-2 border-black bg-[#171717] px-4 py-3.5 text-sm text-[#f2f4e9] shadow-[4px_4px_0_#000] lg:bottom-6"><Sparkles size={17} className="shrink-0 text-[#f2f4e9]" /><span className="leading-snug">{toast}</span><button className="ml-1 shrink-0 opacity-60 hover:opacity-100" onClick={() => setToast(null)} aria-label="Fechar aviso"><X size={15} /></button></div>}
        <EmergencyButton />
      </div>
    </AppContext.Provider>
  );
}
