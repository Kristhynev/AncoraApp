"use client";

import { MessageCircle, Send } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { useApp } from "@/components/AppContext";
import { GuardianPortrait } from "@/components/GuardianPortrait";
import { SectionHeader } from "@/components/ui";
import { apiFetch } from "@/lib/api";
import { guardianByKey } from "@/lib/guardians";

type Message = { id: number; role: "user" | "guardian"; body: string };
const STARTERS = ["Hoje está difícil", "Quero falar de algo bom", "Me ajuda a respirar"];

export function Chat() {
  const { guardian: selectedGuardian } = useApp();
  const guardian = guardianByKey(selectedGuardian);
  const [messages, setMessages] = useState<Message[]>([]);
  const [message, setMessage] = useState("");
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    void apiFetch("/api/chat", { cache: "no-store" })
      .then((response) => {
        if (!response.ok) throw new Error("Não foi possível carregar a conversa.");
        return response.json();
      })
      .then((data) => { if (data.messages) setMessages(data.messages); })
      .catch(() => setError("Não foi possível carregar a conversa. Tente novamente."));
  }, []);

  useEffect(() => { endRef.current?.scrollIntoView({ behavior: "smooth" }); }, [messages]);

  async function send(event: React.FormEvent) {
    event.preventDefault();
    const text = message.trim();
    if (!text || sending) return;
    setSending(true);
    setError("");
    setMessage("");
    try {
      const response = await apiFetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: text }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Não foi possível enviar. Tente novamente.");
      setMessages((current) => [...current, ...data.messages]);
    } catch (caught) {
      setMessage(text);
      setError(caught instanceof Error ? caught.message : "Não foi possível enviar. Tente novamente.");
    } finally {
      setSending(false);
    }
  }

  return (
    <div className="mx-auto max-w-3xl space-y-5">
      <SectionHeader eyebrow="um espaço de escuta virtual" title="Chat" description="Pode chegar do jeito que está. Seu guardião virtual pode ajudar a organizar o que sente, sem pressa e sem julgamentos." />
      <section className="overflow-hidden rounded-[22px] border-2 border-black bg-[#171717]">
        <div className="flex items-center gap-3 border-b border-white/20 px-4 py-3 text-white">
          <span className="h-11 w-11 overflow-hidden rounded-xl border border-white/50"><GuardianPortrait guardian={guardian.key} /></span>
          <div><p className="text-sm font-bold">{guardian.name}</p><p className="text-xs text-[#c4c1ba]">Seu guardião · apoio virtual</p></div>
        </div>
        <div className="soft-scroll min-h-[420px] max-h-[520px] overflow-y-auto bg-[#f4f1eb] p-4 sm:p-5">
          {messages.length === 0 && (
            <div className="mx-auto max-w-sm py-16 text-center">
              <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-full border-2 border-black"><MessageCircle size={20} /></span>
              <p className="mt-4 text-sm font-bold">Oi, {guardian.name.toLowerCase()} por aqui.</p>
              <p className="mt-2 text-xs leading-relaxed text-muted">Você não precisa encontrar as palavras perfeitas. O que está passando pela sua cabeça agora?</p>
              <div className="mt-4 flex flex-wrap justify-center gap-2">
                {STARTERS.map((starter) => <button key={starter} type="button" onClick={() => setMessage(starter)} className="chip">{starter}</button>)}
              </div>
            </div>
          )}
          <div className="space-y-3">
            {messages.map((item) => (
              <div key={item.id} className={`flex ${item.role === "user" ? "justify-end" : "justify-start"}`}>
                <p className={`max-w-[85%] rounded-2xl px-4 py-3 text-sm leading-relaxed ${item.role === "user" ? "rounded-br-md bg-black text-white" : "rounded-bl-md border border-black bg-[#e4e1db] text-ink"}`}>{item.body}</p>
              </div>
            ))}
            {sending && <div className="flex justify-start"><p className="rounded-2xl rounded-bl-md border border-black bg-[#e4e1db] px-4 py-3 text-sm text-muted" role="status">{guardian.name} está pensando numa resposta…</p></div>}
          </div>
          <div ref={endRef} />
        </div>
        {error && <p className="border-t border-black bg-[#fff0e8] px-4 py-2 text-sm text-[#7d2222]" role="alert">{error}</p>}
        <form onSubmit={send} className="flex gap-2 border-t border-black bg-[#e4e1db] p-3">
          <input className="input" value={message} onChange={(event) => setMessage(event.target.value)} placeholder="Escreva uma mensagem..." maxLength={1000} />
          <button type="submit" disabled={!message.trim() || sending} className="btn btn-primary px-4" aria-label="Enviar mensagem"><Send size={17} /></button>
        </form>
      </section>
      <p className="text-center text-xs leading-relaxed text-muted">As respostas são automáticas e oferecem apoio geral — não substituem uma pessoa de confiança nem acompanhamento profissional. Se você estiver em perigo agora, use o botão “Ajuda imediata”.</p>
    </div>
  );
}
