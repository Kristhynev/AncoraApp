"use client";

import { Phone, Plus, Trash2, UserRound } from "lucide-react";
import { useEffect, useState } from "react";
import { SectionHeader } from "@/components/ui";
import { apiFetch } from "@/lib/api";

type Contact = { id: number; name: string; phone: string; relationship: string | null };

export function Contacts() {
  const [contacts, setContacts] = useState<Contact[]>([]);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [relationship, setRelationship] = useState("");
  const [error, setError] = useState("");

  async function load() {
    const response = await apiFetch("/api/contacts", { cache: "no-store" });
    const data = await response.json();
    if (response.ok) setContacts(data.contacts);
  }

  useEffect(() => {
    void apiFetch("/api/contacts", { cache: "no-store" })
      .then((response) => response.json())
      .then((data) => { if (data.contacts) setContacts(data.contacts); });
  }, []);

  async function add(event: React.FormEvent) {
    event.preventDefault();
    setError("");
    const response = await apiFetch("/api/contacts", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, phone, relationship }),
    });
    if (!response.ok) {
      const data = await response.json();
      setError(data.error || "Não foi possível adicionar.");
      return;
    }
    setName("");
    setPhone("");
    setRelationship("");
    await load();
  }

  async function remove(id: number) {
    await apiFetch(`/api/contacts/${id}`, { method: "DELETE" });
    await load();
  }

  return (
    <div className="mx-auto max-w-4xl space-y-5">
      <SectionHeader eyebrow="rede de apoio" title="Contatos de emergência" description="Guarde pessoas de confiança para encontrar apoio quando precisar." />
      <section className="grid gap-4 lg:grid-cols-2">
        <form onSubmit={add} className="rounded-[22px] border-2 border-black bg-[#171717] p-5 text-white sm:p-6">
          <p className="eyebrow text-[#d0cec8]">novo contato</p>
          <div className="mt-4 space-y-3">
            <label className="block text-xs font-bold">Nome
              <input className="input mt-2" value={name} onChange={(event) => setName(event.target.value)} placeholder="Nome da pessoa" maxLength={80} required />
            </label>
            <label className="block text-xs font-bold">Telefone
              <input className="input mt-2" value={phone} onChange={(event) => setPhone(event.target.value)} placeholder="(11) 99999-9999" maxLength={30} required />
            </label>
            <label className="block text-xs font-bold">Relacionamento
              <input className="input mt-2" value={relationship} onChange={(event) => setRelationship(event.target.value)} placeholder="Amigo, familiar, profissional..." maxLength={40} />
            </label>
          </div>
          {error && <p role="alert" className="mt-3 text-sm text-[#ffcaca]">{error}</p>}
          <button type="submit" className="btn mt-4 w-full border-[#f4f1eb] bg-[#f4f1eb] text-black"><Plus size={16} />Adicionar contato</button>
        </form>

        <div className="rounded-[22px] border-2 border-black bg-[#e4e1db] p-5 sm:p-6">
          <p className="eyebrow text-muted">contatos cadastrados</p>
          {contacts.length === 0 ? (
            <div className="mt-4 flex min-h-48 items-center justify-center rounded-2xl border border-dashed border-black/40 p-5 text-center text-sm text-muted">
              Nenhum contato salvo ainda.
            </div>
          ) : (
            <div className="mt-4 space-y-2.5">
              {contacts.map((contact) => (
                <div key={contact.id} className="flex items-center gap-3 rounded-2xl border border-black bg-[#f4f1eb] p-3">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-black"><UserRound size={18} /></span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-bold">{contact.name}</p>
                    <p className="text-xs text-muted">{contact.relationship || "Contato de confiança"} · {contact.phone}</p>
                  </div>
                  <a href={`tel:${contact.phone}`} className="rounded-full border border-black p-2" aria-label={`Ligar para ${contact.name}`}><Phone size={16} /></a>
                  <button onClick={() => void remove(contact.id)} className="rounded-full p-2 text-muted hover:text-ink" aria-label={`Remover ${contact.name}`}><Trash2 size={16} /></button>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
