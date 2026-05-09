"use client";

import Link from "next/link";
import { useState } from "react";
import * as walletService from "../../../../services/wallet";
import { uiActions } from "../../../../store/uiStore";

const pageStyles = "body { font-family: 'Inter', sans-serif; -webkit-font-smoothing: antialiased; -moz-osx-font-smoothing: grayscale; } .no-scrollbar::-webkit-scrollbar { display: none; } .no-scrollbar { -ms-overflow-style: none; scrollbar-width: none; } @view-transition { navigation: auto; } html { background-color: #ffffff; } ::view-transition { background-color: #ffffff; } ::view-transition-old(main-header), ::view-transition-new(main-header), ::view-transition-old(bottom-nav), ::view-transition-new(bottom-nav) { animation: none; mix-blend-mode: normal; } ::view-transition-old(main-content) { animation: 0.25s ease-out both fade-out; } ::view-transition-new(main-content) { animation: 0.25s ease-in 0.1s both fade-in; } @keyframes fade-out { from { opacity: 1; } to { opacity: 1; } } @keyframes fade-in { from { opacity: 1; } to { opacity: 1; } }";

export default function Page() {
  const [amount, setAmount] = useState("25");
  const [requester, setRequester] = useState("");
  const [note, setNote] = useState("");
  const [saving, setSaving] = useState(false);

  const onSend = async () => {
    const value = Number(amount);
    if (!value || !requester.trim()) {
      uiActions.showToast("Informations incomplètes.", "error");
      return;
    }
    try {
      setSaving(true);
      const requesterId = (await walletService.resolveRecipientId(requester.trim())) ?? requester.trim();
      await walletService.requestWallet({ amount: value, requesterId });
      setNote("");
      uiActions.showToast("Demande envoyée.", "success");
    } catch {
      uiActions.showToast("Impossible d'envoyer la demande.", "error");
    } finally {
      setSaving(false);
    }
  };

  return (
    <>
      <style dangerouslySetInnerHTML={{ __html: pageStyles }} />
      <div id="wallet-request-react-root" className="w-full h-screen flex flex-col bg-white overflow-hidden">
        <header className="shrink-0 pt-14 px-5 pb-4 bg-white sticky top-0 z-30 flex items-center justify-between border-b border-gray-50" style={{ viewTransitionName: "main-header" as never }}>
          <Link id="btn-back-to-wallet" href="/profile/wallet" className="w-10 h-10 flex items-center justify-center bg-gray-50 rounded-full text-gray-900 transition-transform active:scale-95"><iconify-icon icon="lucide:chevron-left" className="text-xl"></iconify-icon></Link>
          <h1 className="text-lg font-bold text-gray-900">Demande d&apos;argent</h1>
          <div className="w-10"></div>
        </header>

        <main className="flex-1 overflow-y-auto pb-[120px]" style={{ viewTransitionName: "main-content" as never }}>
          <section className="px-5 mt-8">
            <div className="flex flex-col items-center">
              <span className="text-sm text-gray-400 font-medium mb-4 uppercase tracking-widest">Montant à demander</span>
              <div className="flex items-center gap-1">
                <span className="text-4xl font-extrabold text-orange-500 mb-2">CFA</span>
                <input type="number" value={amount} onChange={(event) => setAmount(event.target.value)} className="text-6xl font-black text-gray-900 bg-transparent border-none outline-none w-48 text-center focus:ring-0" />
              </div>
            </div>
          </section>

          <section className="mt-12 px-5">
            <h3 className="text-sm font-bold text-gray-900 mb-4">Demander à</h3>
            <div className="relative">
              <iconify-icon icon="lucide:search" className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 text-xl"></iconify-icon>
              <input type="text" value={requester} onChange={(event) => setRequester(event.target.value)} placeholder="Numéro / email / ID" className="w-full bg-gray-100 rounded-2xl py-4 pl-12 pr-4 text-sm focus:ring-2 focus:ring-orange-200 outline-none transition-all" />
            </div>
          </section>

          <section className="mt-10 px-5">
            <h3 className="text-sm font-bold text-gray-900 mb-4">Message</h3>
            <textarea rows={2} value={note} onChange={(event) => setNote(event.target.value)} placeholder="Ex: remboursement déjeuner" className="w-full bg-gray-50 border border-gray-100 rounded-2xl p-4 text-sm focus:ring-2 focus:ring-orange-200 focus:bg-white outline-none transition-all resize-none"></textarea>
          </section>

          <div className="px-5 mt-10">
            <button id="btn-send-request" onClick={() => void onSend()} disabled={saving} className="w-full bg-orange-500 text-white font-bold py-4 rounded-3xl shadow-lg shadow-orange-100 active:scale-95 transition-all flex items-center justify-center gap-2 disabled:opacity-70">
              <span>{saving ? "Envoi..." : "Envoyer la demande"}</span>
              <iconify-icon icon="lucide:arrow-right"></iconify-icon>
            </button>
          </div>
        </main>
      </div>
    </>
  );
}
