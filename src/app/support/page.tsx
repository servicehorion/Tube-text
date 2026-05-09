"use client";

import Link from "next/link";
import { FormEvent, useEffect, useMemo, useState } from "react";
import type { FaqItem, SupportTicket } from "../../services/support";
import { createSupportTicket, fetchFaq, fetchSupportTickets } from "../../services/support";

const pageStyles =
  "body {\n            font-family: 'Inter', sans-serif;\n            -webkit-font-smoothing: antialiased;\n            -moz-osx-font-smoothing: grayscale;\n        }\n        .no-scrollbar::-webkit-scrollbar {\n            display: none;\n        }\n        .no-scrollbar {\n            -ms-overflow-style: none;\n            scrollbar-width: none;\n        }\n        @view-transition {\n            navigation: auto;\n        }\n        ::view-transition-old(main-content) {\n            animation: 0.25s ease-out both fade-out;\n        }\n        ::view-transition-new(main-content) {\n            animation: 0.25s ease-in 0.1s both fade-in;\n        }\n        @keyframes fade-out {\n            from { opacity: 1; }\n            to { opacity: 0; }\n        }\n        @keyframes fade-in {\n            from { opacity: 0; }\n            to { opacity: 1; }\n        }\n        ::view-transition-old(main-header), ::view-transition-new(main-header),\n        ::view-transition-old(bottom-nav), ::view-transition-new(bottom-nav) {\n            animation: none;\n            mix-blend-mode: normal;\n        }";

const SUBJECT_OPTIONS = [
  "General",
  "Probleme de commande",
  "Paiement",
  "Portefeuille",
  "Autre",
] as const;

export default function SupportPage() {
  const [faq, setFaq] = useState<FaqItem[]>([]);
  const [tickets, setTickets] = useState<SupportTicket[]>([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState("");
  const [openFaqId, setOpenFaqId] = useState<string | null>(null);
  const [subject, setSubject] = useState<(typeof SUBJECT_OPTIONS)[number]>("General");
  const [message, setMessage] = useState("");
  const [submitState, setSubmitState] = useState<"idle" | "saving" | "success" | "error">("idle");
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);

  useEffect(() => {
    let mounted = true;
    const run = async () => {
      setLoading(true);
      try {
        const [faqData, ticketData] = await Promise.all([fetchFaq(), fetchSupportTickets()]);
        if (!mounted) return;
        setFaq(faqData);
        setOpenFaqId(faqData[0]?.id ?? null);
        setTickets(ticketData);
        setLoadError(null);
      } catch (error) {
        if (!mounted) return;
        setFaq([]);
        setTickets([]);
        setOpenFaqId(null);
        setLoadError(error instanceof Error ? error.message : "Support indisponible.");
      } finally {
        if (mounted) setLoading(false);
      }
    };
    void run();
    return () => {
      mounted = false;
    };
  }, []);

  const filteredFaq = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    if (!normalized) return faq;
    return faq.filter(
      (item) =>
        item.question.toLowerCase().includes(normalized) ||
        item.answer.toLowerCase().includes(normalized)
    );
  }, [faq, query]);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!message.trim()) {
      setSubmitState("error");
      setSubmitError("Le message est requis.");
      return;
    }
    setSubmitState("saving");
    setSubmitError(null);
    try {
      await createSupportTicket({ subject, message });
      setSubmitState("success");
      setMessage("");
      const updated = await fetchSupportTickets();
      setTickets(updated);
    } catch (error) {
      const text = error instanceof Error ? error.message : "Echec de l'envoi.";
      setSubmitState("error");
      setSubmitError(text);
    }
  };

  return (
    <>
      <style dangerouslySetInnerHTML={{ __html: pageStyles }} />
      <div className="w-full h-screen bg-gray-50 flex flex-col">
        <header
          className="shrink-0 pt-14 px-5 pb-4 bg-white sticky top-0 z-30 shadow-sm shadow-gray-100"
          style={{ viewTransitionName: "main-header" }}
        >
          <div className="flex items-center gap-4">
            <Link
              id="back-to-profile"
              href="/profile"
              className="w-10 h-10 flex items-center justify-center bg-gray-100 rounded-full text-gray-900"
            >
              <iconify-icon icon="lucide:arrow-left" className="text-xl"></iconify-icon>
            </Link>
            <h1 className="text-xl font-bold text-gray-900">Centre d&apos;aide</h1>
          </div>
        </header>

        <main className="flex-1 overflow-y-auto pb-32" style={{ viewTransitionName: "main-content" }}>
          <section className="px-5 mt-6">
            <div className="bg-orange-500 rounded-[2rem] p-6 text-white">
              <h2 className="text-xl font-bold mb-4">Comment pouvons-nous vous aider ?</h2>
              <div className="relative">
                <iconify-icon
                  icon="lucide:search"
                  className="absolute left-4 top-1/2 -translate-y-1/2 text-orange-400 text-xl"
                ></iconify-icon>
                <input
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                  type="text"
                  placeholder="Probleme commande, paiement..."
                  className="w-full bg-white rounded-2xl py-4 pl-12 pr-4 text-sm text-gray-900 focus:ring-2 focus:ring-amber-200 outline-none"
                />
              </div>
            </div>
          </section>

          <section className="px-5 mt-8 grid grid-cols-3 gap-3">
            <a
              href="#contact-form"
              className="flex flex-col items-center gap-2 p-4 bg-white rounded-[2rem] shadow-sm border border-gray-100"
            >
              <div className="w-12 h-12 bg-orange-100 rounded-full flex items-center justify-center text-orange-600">
                <iconify-icon icon="lucide:message-circle" className="text-2xl"></iconify-icon>
              </div>
              <span className="text-[11px] font-bold text-gray-700">Chat</span>
            </a>
            <a
              href="tel:+242000000000"
              className="flex flex-col items-center gap-2 p-4 bg-white rounded-[2rem] shadow-sm border border-gray-100"
            >
              <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center text-green-600">
                <iconify-icon icon="lucide:phone" className="text-2xl"></iconify-icon>
              </div>
              <span className="text-[11px] font-bold text-gray-700">Appel</span>
            </a>
            <a
              href="#contact-form"
              className="flex flex-col items-center gap-2 p-4 bg-white rounded-[2rem] shadow-sm border border-gray-100"
            >
              <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center text-blue-600">
                <iconify-icon icon="lucide:mail" className="text-2xl"></iconify-icon>
              </div>
              <span className="text-[11px] font-bold text-gray-700">Ticket</span>
            </a>
          </section>

          <section className="mt-10">
            <div className="px-5 mb-4">
              <h3 className="text-lg font-bold text-gray-900">Questions frequentes</h3>
            </div>
            <div className="px-5 space-y-3">
              {loadError ? (
                <div className="bg-white rounded-2xl border border-red-100 p-4 text-sm text-red-500">
                  {loadError}
                </div>
              ) : null}
              {loading ? (
                <div className="bg-white rounded-2xl border border-gray-100 p-4 text-sm text-gray-500">
                  Chargement...
                </div>
              ) : null}
              {!loading && filteredFaq.length === 0 ? (
                <div className="bg-white rounded-2xl border border-gray-100 p-4 text-sm text-gray-500">
                  Aucune reponse pour cette recherche.
                </div>
              ) : null}
              {filteredFaq.map((item) => {
                const isOpen = openFaqId === item.id;
                return (
                  <div key={item.id} className="bg-white rounded-2xl border border-gray-100 overflow-hidden">
                    <button
                      type="button"
                      onClick={() => setOpenFaqId(isOpen ? null : item.id)}
                      className="w-full p-4 flex items-center justify-between text-left"
                    >
                      <span className="text-sm font-semibold text-gray-800">{item.question}</span>
                      <iconify-icon
                        icon={isOpen ? "lucide:chevron-up" : "lucide:chevron-down"}
                        className="text-gray-400"
                      ></iconify-icon>
                    </button>
                    {isOpen ? (
                      <div className="px-4 pb-4">
                        <p className="text-xs text-gray-500 leading-relaxed">{item.answer}</p>
                      </div>
                    ) : null}
                  </div>
                );
              })}
            </div>
          </section>

          <section className="mt-10 px-5">
            <div className="bg-white rounded-[2.5rem] p-6 border border-gray-100 shadow-sm">
              <h3 className="text-lg font-bold text-gray-900 mb-4">Mes tickets recents</h3>
              {tickets.length === 0 ? (
                <p className="text-sm text-gray-500">Aucun ticket pour le moment.</p>
              ) : (
                <div className="space-y-3">
                  {tickets.slice(0, 5).map((ticket) => (
                    <div key={ticket.id} className="rounded-2xl border border-gray-100 p-4 bg-gray-50/50">
                      <p className="text-sm font-semibold text-gray-900">{ticket.title}</p>
                      <p className="text-xs text-gray-500 mt-1">{ticket.message || "Sans details"}</p>
                      <p className="text-[10px] text-gray-400 mt-2">
                        {new Date(ticket.createdAt).toLocaleString("fr-FR")}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </section>

          <section id="contact-form" className="mt-10 px-5">
            <div className="bg-white rounded-[2.5rem] p-6 border border-gray-100 shadow-sm">
              <h3 className="text-lg font-bold text-gray-900 mb-6">Envoyer un message</h3>
              <form className="space-y-4" onSubmit={handleSubmit}>
                <div>
                  <label className="text-[10px] text-gray-400 uppercase font-bold mb-1 block px-1">
                    Sujet
                  </label>
                  <select
                    value={subject}
                    onChange={(event) => setSubject(event.target.value as (typeof SUBJECT_OPTIONS)[number])}
                    className="w-full bg-gray-50 border border-gray-100 rounded-xl py-3 px-4 text-sm outline-none focus:ring-2 focus:ring-orange-200 transition-all"
                  >
                    {SUBJECT_OPTIONS.map((option) => (
                      <option key={option} value={option}>
                        {option}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="text-[10px] text-gray-400 uppercase font-bold mb-1 block px-1">
                    Message
                  </label>
                  <textarea
                    rows={4}
                    value={message}
                    onChange={(event) => setMessage(event.target.value)}
                    placeholder="Decrivez votre probleme ici..."
                    className="w-full bg-gray-50 border border-gray-100 rounded-xl py-3 px-4 text-sm outline-none focus:ring-2 focus:ring-orange-200 transition-all resize-none"
                  ></textarea>
                </div>
                {submitState === "success" ? (
                  <p className="text-xs text-green-600 px-1">Ticket envoye avec succes.</p>
                ) : null}
                {submitError ? <p className="text-xs text-red-500 px-1">{submitError}</p> : null}
                <button
                  type="submit"
                  disabled={submitState === "saving"}
                  className="w-full bg-orange-500 text-white font-bold py-4 rounded-xl shadow-lg shadow-orange-100 hover:bg-orange-600 transition-colors active:scale-[0.98] disabled:opacity-70"
                >
                  {submitState === "saving" ? "Envoi..." : "Envoyer le ticket"}
                </button>
              </form>
            </div>
          </section>
        </main>

        <nav
          className="shrink-0 fixed bottom-0 w-full bg-white border-t border-gray-100 px-6 pt-3 pb-[34px] z-50 flex justify-between items-center"
          style={{ viewTransitionName: "bottom-nav" }}
        >
          <Link id="nav-home" href="/" className="flex flex-col items-center gap-1 group">
            <iconify-icon
              icon="lucide:home"
              className="text-2xl text-gray-300 group-hover:text-gray-500 transition-colors"
            ></iconify-icon>
            <span className="text-[10px] font-medium text-gray-400">Accueil</span>
          </Link>
          <Link id="nav-search" href="/explore" className="flex flex-col items-center gap-1 group">
            <iconify-icon
              icon="lucide:search"
              className="text-2xl text-gray-300 group-hover:text-gray-500 transition-colors"
            ></iconify-icon>
            <span className="text-[10px] font-medium text-gray-400">Explorer</span>
          </Link>
          <Link id="nav-orders" href="/orders" className="flex flex-col items-center gap-1 group">
            <iconify-icon
              icon="lucide:shopping-bag"
              className="text-2xl text-gray-300 group-hover:text-gray-500 transition-colors"
            ></iconify-icon>
            <span className="text-[10px] font-medium text-gray-400">Commandes</span>
          </Link>
          <Link id="nav-wallet" href="/profile/wallet" className="flex flex-col items-center gap-1 group">
            <iconify-icon
              icon="lucide:wallet"
              className="text-2xl text-gray-300 group-hover:text-gray-500 transition-colors"
            ></iconify-icon>
            <span className="text-[10px] font-medium text-gray-400">Portefeuille</span>
          </Link>
          <Link id="nav-profile" href="/profile" className="flex flex-col items-center gap-1 group">
            <iconify-icon icon="lucide:user" className="text-2xl text-orange-500"></iconify-icon>
            <span className="text-[10px] font-bold text-orange-500">Profil</span>
          </Link>
        </nav>
      </div>
    </>
  );
}
