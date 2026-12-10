"use client";

import { ArrowRight, LockKeyhole, Mail, Shield, Sparkles, UserRound } from "lucide-react";
import { useEffect, useState, type FormEvent } from "react";
import { AnchorLogo } from "@/components/AnchorLogo";
import { GuardianPortrait } from "@/components/GuardianPortrait";
import { apiFetch, appHomeUrl, apiUrl } from "@/lib/api";
import { GUARDIANS } from "@/lib/guardians";

type AuthMode = "login" | "register";

export function AuthScreen({ initialMode, initialError = "" }: { initialMode: AuthMode; initialError?: string }) {
  const [opened, setOpened] = useState(false);
  const [mode, setMode] = useState<AuthMode>(initialMode);
  const [name, setName] = useState("");
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState(initialError);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    const timer = window.setTimeout(() => setOpened(true), 1350);
    return () => window.clearTimeout(timer);
  }, []);

  if (!opened) {
    return (
      <main className="auth-stage mono-only">
        <button className="auth-splash animate-fade-up" onClick={() => setOpened(true)} aria-label="Abrir o Âncora">
          <span className="auth-splash-mark"><AnchorLogo className="h-[90px] w-[84px] text-black sm:h-[112px] sm:w-[104px]" /></span>
          <span className="font-display mt-7 text-3xl tracking-[.12em] text-black">ÂNCORA</span>
          <span className="eyebrow mt-2 text-[#55534f]">um lugar para voltar a si</span>
          <span className="auth-splash-prompt mt-10">toque para começar <ArrowRight size={13} /></span>
        </button>
      </main>
    );
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submitting) return;
    setSubmitting(true);
    setError("");
    try {
      const response = await apiFetch(mode === "login" ? "/api/auth/login" : "/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email: identifier, password }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || data.detail || "Não foi possível entrar.");
      window.location.replace(appHomeUrl());
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Não foi possível entrar. Tente novamente.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main className="auth-stage mono-only">
      <section className="auth-card animate-fade-up">
        <div className="auth-aside">
          <div className="auth-brand-mark"><AnchorLogo className="h-12 w-11 text-black" /></div>
          <p className="eyebrow mt-6 text-[#aaa8a2]">sua próxima jornada começa aqui</p>
          <h1 className="font-display mt-3 text-[2.05rem] leading-[1.05] text-[#f4f1eb] sm:text-[2.45rem]">Um ponto de apoio para dias reais.</h1>
          <p className="mt-3 max-w-sm text-sm leading-relaxed text-[#c2c0ba]">Respire, escreva e encontre um jeito pequeno de seguir. Sem precisar vencer tudo de uma vez.</p>

          <div className="mt-8">
            <p className="eyebrow text-[#aaa8a2]">guardiões que caminham com você</p>
            <div className="auth-guardian-grid mt-3">
              {GUARDIANS.map((guardian) => (
                <div key={guardian.key} className="auth-guardian-tile">
                  <span className="auth-guardian-avatar"><GuardianPortrait guardian={guardian.key} /></span>
                  <span>{guardian.name}</span>
                </div>
              ))}
            </div>
            <p className="mt-3 text-xs leading-relaxed text-[#aaa8a2]">Escolha o guardião que vai acompanhar sua jornada.</p>
          </div>

          <div className="auth-quote mt-auto pt-7"><Sparkles size={17} /><span>Você só precisa chegar como está.</span></div>
        </div>

        <div className="auth-form-panel">
          <div className="auth-form-logo">
            <span className="auth-form-logo-mark"><AnchorLogo className="h-12 w-11 text-black" /></span>
            <span className="font-display text-xl tracking-[.1em] text-black">ÂNCORA</span>
          </div>
          <p className="eyebrow mt-6 text-muted">{mode === "login" ? "seu espaço espera por você" : "um novo capítulo começa"}</p>
          <h2 className="font-display mt-2 text-[1.9rem] leading-tight text-ink">{mode === "login" ? "Que bom ter você de volta." : "Vamos criar seu espaço."}</h2>
          <p className="mt-2 text-sm leading-relaxed text-muted">{mode === "login" ? "Entre com seu e-mail ou nome de usuário." : "Seus registros ficam privados e ligados à sua conta."}</p>

          <form className="mt-6 space-y-4" onSubmit={(event) => void submit(event)}>
            {mode === "register" && (
              <label className="auth-label" htmlFor="auth-name">
                Seu nome
                <span className="auth-input-wrap"><UserRound size={16} /><input id="auth-name" name="name" className="input" autoComplete="name" placeholder="Como podemos chamar você?" value={name} onChange={(event) => setName(event.target.value)} minLength={2} maxLength={80} required /></span>
              </label>
            )}
            <label className="auth-label" htmlFor="auth-email">
              {mode === "login" ? "E-mail ou nome de usuário" : "E-mail"}
              <span className="auth-input-wrap"><Mail size={16} /><input id="auth-email" name="email" className="input" type={mode === "login" ? "text" : "email"} inputMode={mode === "login" ? "email" : undefined} autoComplete={mode === "login" ? "username" : "email"} placeholder={mode === "login" ? "Seu e-mail ou nome de usuário" : "voce@exemplo.com"} value={identifier} onChange={(event) => setIdentifier(event.target.value)} maxLength={255} required /></span>
            </label>
            <label className="auth-label" htmlFor="auth-password">
              Senha
              <span className="auth-input-wrap"><LockKeyhole size={16} /><input id="auth-password" name="password" className="input" type="password" autoComplete={mode === "login" ? "current-password" : "new-password"} placeholder={mode === "login" ? "Sua senha" : "Pelo menos 8 caracteres"} value={password} onChange={(event) => setPassword(event.target.value)} minLength={mode === "register" ? 8 : 1} maxLength={128} required /></span>
            </label>

            {error && <p role="alert" className="auth-error">{error}</p>}
            <button type="submit" disabled={submitting} className="btn btn-primary mt-2 w-full py-3.5">{submitting ? "Aguarde…" : mode === "login" ? "Entrar" : "Criar minha conta"}<ArrowRight size={16} /></button>
          </form>

          <div className="auth-guest-entry">
            <div className="auth-guest-divider"><span>ou</span></div>
            <a className="btn btn-outline w-full py-3" href={apiUrl("/api/auth/google/start")}>
              <span aria-hidden="true" className="flex h-4 w-4 items-center justify-center rounded-full border border-[#4285f4] text-[10px] font-black text-[#4285f4]">G</span>
              Entrar com Google
            </a>
            <a className="btn btn-outline w-full py-3" href={apiUrl("/api/auth/guest")}><UserRound size={16} /> Entrar como visitante</a>
            <p>Sem senha nem cadastro. O perfil temporário e os registros são apagados ao sair.</p>
          </div>

          <div className="auth-switch">
            {mode === "login" ? "Ainda não tem uma conta?" : "Já tem uma conta?"}
            <button type="button" onClick={() => { setMode(mode === "login" ? "register" : "login"); setError(""); }}>{mode === "login" ? "Criar conta" : "Fazer login"}</button>
          </div>

          <div className="auth-privacy"><Shield size={15} /><span>Um espaço só seu. Suas anotações não ficam públicas.</span></div>
          <div className="mt-6 hidden flex-wrap items-center justify-center gap-x-2 gap-y-1 text-[0.65rem] font-bold uppercase tracking-[.12em] text-[#8c8982] sm:flex">
            {GUARDIANS.map((guardian, index) => (
              <span key={guardian.key} className="flex items-center gap-2">
                {index > 0 && <span>·</span>}
                {guardian.name}
              </span>
            ))}
          </div>
        </div>
      </section>
    </main>
  );
}
