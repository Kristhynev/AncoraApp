"use client";

import { createContext, useContext } from "react";
import type { GuardianKey } from "@/lib/guardians";
import type { AccentKey, AppState, ViewKey } from "@/lib/types";

export type NavigationOptions = {
  prefillMood?: number;
  autoStart?: boolean;
};

export type AppContextValue = {
  state: AppState;
  today: string;
  view: ViewKey;
  go: (view: ViewKey, options?: NavigationOptions) => void;
  prefillMood: number | null;
  autoStart: boolean;
  accent: AccentKey;
  setAccent: (accent: AccentKey) => void;
  lowEnergy: boolean;
  setLowEnergy: (value: boolean) => void;
  guardian: GuardianKey;
  setGuardian: (guardian: GuardianKey) => void;
  quickMood: (mood: number) => void;
  action: (url: string, init: RequestInit, message: string) => Promise<boolean>;
  busy: boolean;
  notify: (message: string) => void;
};

export const AppContext = createContext<AppContextValue | null>(null);

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useApp must be used inside AppContext.Provider");
  return ctx;
}
