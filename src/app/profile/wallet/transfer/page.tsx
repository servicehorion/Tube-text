"use client";

import Link from "next/link";
import { useState } from "react";
import * as walletService from "../../../../services/wallet";
import { uiActions } from "../../../../store/uiStore";

const pageStyles = "body { font-family: 'Inter', sans-serif; -webkit-font-smoothing: antialiased; -moz-osx-font-smoothing: grayscale; } .no-scrollbar::-webkit-scrollbar { display: none; } .no-scrollbar { -ms-overflow-style: none; scrollbar-width: none; } @view-transition { navigation: auto; } ::view-transition-old(main-content) { animation: 0.25s ease-out both fade-out; } ::view-transition-new(main-content) { animation: 0.25s ease-in 0.1s both fade-in; } @keyframes fade-out { from { opacity: 1; } to { opacity: 0; } } @keyframes fade-in { from { opacity: 0; } to { opacity: 1; } } ::view-transition-old(main-header), ::view-transition-new(main-header), ::view-transition-old(bottom-nav), ::view-transition-new(bottom-nav) { animation: none; mix-blend-mode: normal; }";

const quickAmounts = [5, 25, 50, 100];

export default function Page() {
  const [recipient, setRecipient] = useState("");
  const [amount, setAmount] = useState(25);
  const [note, setNote] = useState("");
  const [saving, setSaving] = useState(false);

  const onTransfer = async () => {
    if (!recipient.trim() || !amount) {
      uiActions.showToast("Informations incomplètes.", "error");
      return;
    }
    try {
      setSaving(true);
      const recipientId = (await walletService.resolveRecipientId(recipient.trim())) ?? recipient.trim();
      await walletService.transferWallet({ amount, recipientId });
      uiActions.showToast("Transfert effectué.", "success");
    } catch {
      uiActions.showToast("Transfert impossible.", "error");
    } finally {
      setSaving(false);
    }
  };

  return (
    <>
      <style dangerouslySetInnerHTML={{ __html: pageStyles }} />
      <div id="wallet-transfer-react-root" className="w-full h-screen bg-white flex flex-col overflow-hidden">
        <header className="shrink-0 pt-14 px-5 pb-4 bg-white sticky top-0 z-30" style={{ viewTransitionName: "main-header" as never }}>
          <div className="flex items-center gap-4">
            <Link id="back-to-wallet" href="/profile/wallet" className="w-10 h-10 rounded-full bg-gray-50 flex items-center justify-center text-gray-900"><iconify-icon icon="lucide:arrow-left" className="text-xl"></iconify-icon></Link>
            <h1 className="text-lg font-bold text-gray-900">Transférer</h1>
          </div>
        </header>

        <main className="flex-1 overflow-y-auto pb-32" style={{ viewTransitionName: "main-content" as never }}>
          <section className="px-5 mt-6">
            <label className="block text-xs font-bold text-gray-400 uppercase tracking-widest mb-3">Destinataire</label>
            <div className="relative">
              <iconify-icon icon="lucide:search" className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 text-xl"></iconify-icon>
              <input type="text" value={recipient} onChange={(event) => setRecipient(event.target.value)} placeholder="Numéro / email / ID" className="w-full bg-gray-50 border border-gray-100 rounded-2xl py-4 pl-12 pr-4 text-sm focus:ring-2 focus:ring-amber-200 outline-none transition-all" />
            </div>
          </section>

          <section className="px-5 mt-10">
            <div className="bg-orange-50 rounded-[2.5rem] p-8 border border-orange-100 flex flex-col items-center">
              <span className="text-xs font-bold text-orange-400 uppercase tracking-widest mb-4">Montant</span>
              <div className="flex items-baseline justify-center gap-1 mb-2">
                <span className="text-5xl font-black text-orange-600 tracking-tighter">{amount.toFixed(2)}</span>
                <span className="text-2xl font-bold text-orange-600">CFA</span>
              </div>
              <div className="mt-6 flex flex-wrap justify-center gap-2">
                {quickAmounts.map((quickAmount) => (
                  <button
                    key={quickAmount}
                    type="button"
                    onClick={() => setAmount(quickAmount)}
                    className={amount === quickAmount ? "px-4 py-2 bg-orange-500 text-white rounded-xl text-sm font-bold shadow-md shadow-orange-100" : "px-4 py-2 bg-white border border-orange-200 rounded-xl text-sm font-bold text-orange-600 shadow-sm"}
                  >
                    {quickAmount}
                  </button>
                ))}
              </div>
            </div>
          </section>

          <section className="px-5 mt-6">
            <label className="block text-xs font-bold text-gray-400 uppercase tracking-widest mb-3">Note</label>
            <textarea rows={3} value={note} onChange={(event) => setNote(event.target.value)} placeholder="Ajouter un message (optionnel)" className="w-full bg-gray-50 border border-gray-100 rounded-2xl p-4 text-sm focus:ring-2 focus:ring-amber-200 outline-none transition-all resize-none"></textarea>
          </section>

          <div className="px-5 mt-8">
            <button id="cta-confirm-transfer" type="button" onClick={() => void onTransfer()} disabled={saving} className="w-full bg-orange-500 hover:bg-orange-600 text-white py-4 rounded-2xl font-bold flex items-center justify-center gap-2 shadow-xl shadow-orange-100 transition-all active:scale-[0.98] disabled:opacity-70">
              <iconify-icon icon="lucide:send" className="text-xl"></iconify-icon>
              {saving ? "Transfert..." : "Confirmer le transfert"}
            </button>
            <p className="text-center text-[10px] text-gray-400 mt-4">Le transfert est instantané après validation.</p>
          </div>
        </main>
      </div>
    </>
  );
}
