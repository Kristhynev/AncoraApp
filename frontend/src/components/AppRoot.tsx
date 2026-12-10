"use client";

import { useEffect, useState } from "react";
import { AncoraApp } from "@/components/AncoraApp";
import { AuthScreen } from "@/components/AuthScreen";
import { guardianByKey, type GuardianKey } from "@/lib/guardians";
import { apiFetch } from "@/lib/api";
import { localDay, type AppState } from "@/lib/types";

type Bootstrap =
  | { status: "loading" }
  | { status: "error"; message: string }
  | { status: "anonymous"; initialMode: "login" | "register"; initialError: string }
  | {
      status: "authenticated";
      initialState: AppState;
      user: { id: number; name: string; email: string; accent: string; lowEnergy: boolean; guardian: GuardianKey };
    };

export function AppRoot() {
  const [bootstrap, setBootstrap] = useState<Bootstrap>({ status: "loading" });

  useEffect(() => {
    const authError = new URLSearchParams(window.location.search).get("authError")?.slice(0, 240) ?? "";
    void apiFetch("/api/auth/session", { cache: "no-store" })
      .then(async (response) => {
        const data = await response.json();
        if (!response.ok) throw new Error(data.error || data.detail || "Não foi possível iniciar o Âncora.");
        if (!data.user) {
          setBootstrap({ status: "anonymous", initialMode: data.initialMode, initialError: authError });
          return;
        }
        setBootstrap({
          status: "authenticated",
          user: { ...data.user, guardian: guardianByKey(data.user.guardian).key },
          initialState: data.state,
        });
      })
      .catch((error: unknown) => {
        setBootstrap({
          status: "error",
          message: error instanceof Error ? error.message : "Não foi possível iniciar o Âncora.",
        });
      });
  }, []);

  if (bootstrap.status === "loading") {
    return <main className="auth-stage"><p className="text-sm text-muted">Abrindo seu espaço…</p></main>;
  }
  if (bootstrap.status === "error") {
    return (
      <main className="auth-stage">
        <section className="card max-w-md p-6 text-center">
          <h1 className="font-display text-2xl">Não foi possível abrir o Âncora.</h1>
          <p role="alert" className="mt-3 text-sm text-muted">{bootstrap.message}</p>
          <button className="btn btn-primary mt-5" onClick={() => window.location.reload()}>Tentar novamente</button>
        </section>
      </main>
    );
  }
  if (bootstrap.status === "anonymous") {
    return <AuthScreen initialMode={bootstrap.initialMode} initialError={bootstrap.initialError} />;
  }
  return <AncoraApp initialState={bootstrap.initialState} initialDay={localDay()} user={bootstrap.user} />;
}
