"use client";

import { Check, KeyRound, Save, Shield, Sparkles, UserRound } from "lucide-react";
import { useState, type FormEvent } from "react";
import { useApp } from "@/components/AppContext";
import { GuardianPortrait } from "@/components/GuardianPortrait";
import { Card, SectionHeader } from "@/components/ui";
import { apiFetch } from "@/lib/api";
import { GUARDIANS, guardianByKey, type GuardianKey } from "@/lib/guardians";

type ProfileUser = { name: string; email: string };
type ProfileResponse = { user?: ProfileUser; error?: string; detail?: string };

export function Profile({
  user,
  onUserUpdated,
}: {
  user: ProfileUser;
  onUserUpdated: (user: ProfileUser) => void;
}) {
  const { guardian, setGuardian, action, busy, notify } = useApp();
  const [name, setName] = useState(user.name);
  const [email, setEmail] = useState(user.email);
  const [emailPassword, setEmailPassword] = useState("");
  const [profileError, setProfileError] = useState("");
  const [savingProfile, setSavingProfile] = useState(false);
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [passwordError, setPasswordError] = useState("");
  const [savingPassword, setSavingPassword] = useState(false);

  const isGuest = user.email.endsWith("@guest.ancora.invalid");
  const normalizedEmail = email.trim().toLowerCase();
  const emailChanged = !isGuest && normalizedEmail !== user.email;
  const nameChanged = name.trim() !== user.name;

  async function saveProfile(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (savingProfile) return;
    setProfileError("");

    const body: { name?: string; email?: string; currentPassword?: string } = {};
    if (nameChanged) body.name = name.trim();
    if (emailChanged) {
      if (!emailPassword) {
        setProfileError("Digite sua senha atual para confirmar a troca de e-mail.");
        return;
      }
      body.email = normalizedEmail;
      body.currentPassword = emailPassword;
    }
    if (!body.name && !body.email) return;

    setSavingProfile(true);
    try {
      const response = await apiFetch("/api/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      const data: ProfileResponse = await response.json();
      if (!response.ok) throw new Error(data.error || data.detail || "Não foi possível salvar o perfil.");
      if (!data.user) throw new Error("A API não retornou o perfil atualizado.");
      onUserUpdated(data.user);
      setName(data.user.name);
      setEmail(data.user.email);
      setEmailPassword("");
      notify("Perfil atualizado.");
    } catch (error) {
      setProfileError(error instanceof Error ? error.message : "Não foi possível salvar o perfil.");
    } finally {
      setSavingProfile(false);
    }
  }

  async function changePassword(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (savingPassword) return;
    setPasswordError("");
    if (newPassword !== confirmPassword) {
      setPasswordError("As senhas novas não coincidem.");
      return;
    }

    setSavingPassword(true);
    try {
      const response = await apiFetch("/api/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ currentPassword, newPassword }),
      });
      const data: ProfileResponse = await response.json();
      if (!response.ok) throw new Error(data.error || data.detail || "Não foi possível trocar a senha.");
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
      notify("Senha atualizada.");
    } catch (error) {
      setPasswordError(error instanceof Error ? error.message : "Não foi possível trocar a senha.");
    } finally {
      setSavingPassword(false);
    }
  }

  async function chooseGuardian(key: GuardianKey) {
    if (key === guardian || busy) return;
    const previous = guardian;
    setGuardian(key);
    const ok = await action("/api/preferences", {
      method: "PATCH",
      body: JSON.stringify({ guardian: key }),
    }, `${guardianByKey(key).name} agora acompanha sua jornada.`);
    if (!ok) setGuardian(previous);
  }

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <SectionHeader
        eyebrow="sua conta"
        title="Perfil"
        description="Cuide das suas informações e escolha quem acompanha sua jornada."
      />

      <Card>
        <div className="flex items-center gap-3">
          <span className="flex h-11 w-11 items-center justify-center rounded-xl border-2 border-black bg-[#e4e1db] text-black"><UserRound size={20} /></span>
          <div>
            <p className="font-display text-lg text-ink">Informações da conta</p>
            <p className="text-sm text-muted">Tipo de conta: {isGuest ? "Visitante temporário" : "Conta pessoal"}</p>
          </div>
        </div>

        <form className="mt-5 space-y-4" onSubmit={(event) => void saveProfile(event)}>
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="block text-xs font-bold text-ink" htmlFor="profile-name">
              Nome
              <input
                id="profile-name"
                className="input mt-2"
                value={name}
                onChange={(event) => setName(event.target.value)}
                minLength={2}
                maxLength={80}
                autoComplete="name"
                required
              />
            </label>
            <label className="block text-xs font-bold text-ink" htmlFor="profile-email">
              E-mail
              <input
                id="profile-email"
                className="input mt-2"
                type="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                maxLength={255}
                autoComplete="email"
                disabled={isGuest}
                required
              />
            </label>
          </div>

          {emailChanged && (
            <label className="block max-w-md text-xs font-bold text-ink" htmlFor="profile-email-password">
              Senha atual para confirmar a troca de e-mail
              <input
                id="profile-email-password"
                className="input mt-2"
                type="password"
                value={emailPassword}
                onChange={(event) => setEmailPassword(event.target.value)}
                autoComplete="current-password"
                required
              />
            </label>
          )}

          {isGuest && <p className="text-xs leading-relaxed text-muted">O perfil temporário e seus registros serão apagados quando você sair.</p>}
          {profileError && <p role="alert" className="text-sm text-[#8c2727]">{profileError}</p>}

          <button type="submit" className="btn btn-primary" disabled={savingProfile || (!nameChanged && !emailChanged)}>
            <Save size={16} />{savingProfile ? "Salvando…" : "Salvar perfil"}
          </button>
        </form>
      </Card>

      {!isGuest && (
        <Card>
          <div className="flex items-center gap-3">
            <span className="flex h-11 w-11 items-center justify-center rounded-xl border-2 border-black bg-[#e4e1db] text-black"><KeyRound size={20} /></span>
            <div>
              <p className="font-display text-lg text-ink">Segurança</p>
              <p className="text-sm text-muted">Use sua senha atual para definir uma nova.</p>
            </div>
          </div>

          <form className="mt-5 space-y-4" onSubmit={(event) => void changePassword(event)}>
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="block text-xs font-bold text-ink" htmlFor="profile-current-password">
                Senha atual
                <input
                  id="profile-current-password"
                  className="input mt-2"
                  type="password"
                  value={currentPassword}
                  onChange={(event) => setCurrentPassword(event.target.value)}
                  autoComplete="current-password"
                  maxLength={128}
                  required
                />
              </label>
              <label className="block text-xs font-bold text-ink" htmlFor="profile-new-password">
                Nova senha
                <input
                  id="profile-new-password"
                  className="input mt-2"
                  type="password"
                  value={newPassword}
                  onChange={(event) => setNewPassword(event.target.value)}
                  autoComplete="new-password"
                  minLength={8}
                  maxLength={128}
                  required
                />
              </label>
              <label className="block text-xs font-bold text-ink" htmlFor="profile-confirm-password">
                Confirme a nova senha
                <input
                  id="profile-confirm-password"
                  className="input mt-2"
                  type="password"
                  value={confirmPassword}
                  onChange={(event) => setConfirmPassword(event.target.value)}
                  autoComplete="new-password"
                  minLength={8}
                  maxLength={128}
                  required
                />
              </label>
            </div>

            {passwordError && <p role="alert" className="text-sm text-[#8c2727]">{passwordError}</p>}
            <button type="submit" className="btn btn-primary" disabled={savingPassword}>
              <Shield size={16} />{savingPassword ? "Salvando…" : "Trocar senha"}
            </button>
          </form>
        </Card>
      )}

      <Card>
        <div className="flex items-center gap-3">
          <span className="flex h-11 w-11 items-center justify-center rounded-xl border-2 border-black bg-[#e4e1db] text-black"><Sparkles size={20} /></span>
          <div>
            <p className="font-display text-lg text-ink">Seu guardião</p>
            <p className="text-sm text-muted">Você pode trocar de personagem quando quiser.</p>
          </div>
        </div>

        <div className="mt-5 grid gap-3 sm:grid-cols-2">
          {GUARDIANS.map((option) => {
            const selected = guardian === option.key;
            return (
              <button
                key={option.key}
                type="button"
                onClick={() => void chooseGuardian(option.key)}
                aria-pressed={selected}
                className={`flex items-center gap-3 rounded-2xl border-2 p-3 text-left transition hover:-translate-y-0.5 ${selected ? "border-[var(--accent)] bg-[#e9e6df] shadow-[3px_3px_0_var(--accent)]" : "border-black bg-[#f4f1eb]"}`}
              >
                <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full border border-black bg-[#ece9e3] p-1.5">
                  <GuardianPortrait guardian={option.key} />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="flex items-center gap-1 text-sm font-bold text-ink">
                    {option.name}{selected && <Check size={14} aria-label="Selecionado" />}
                  </span>
                  <span className="mt-0.5 block text-xs text-muted">{option.title}</span>
                  <span className="mt-1 block text-[0.68rem] text-muted">“{option.motto}”</span>
                </span>
              </button>
            );
          })}
        </div>
      </Card>
    </div>
  );
}
