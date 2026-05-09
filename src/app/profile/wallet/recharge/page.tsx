"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import * as walletService from "../../../../services/wallet";
import { uiActions } from "../../../../store/uiStore";

const pageStyles = `body {
  font-family: 'Inter', sans-serif;
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
}
.no-scrollbar::-webkit-scrollbar { display: none; }
.no-scrollbar { -ms-overflow-style: none; scrollbar-width: none; }
@view-transition { navigation: auto; }
::view-transition-old(main-content) { animation: 0.25s ease-out both fade-out; }
::view-transition-new(main-content) { animation: 0.25s ease-in 0.1s both fade-in; }
@keyframes fade-out { from { opacity: 1; } to { opacity: 0; } }
@keyframes fade-in { from { opacity: 0; } to { opacity: 1; } }
::view-transition-old(bottom-nav), ::view-transition-new(bottom-nav) {
  animation: none;
  mix-blend-mode: normal;
}`;

function formatCFA(value: number) {
  return `${Math.round(value).toLocaleString("fr-FR")} CFA`;
}

const amountOptions = [5000, 10000, 20000, 25000, 50000, 100000];

export default function Page() {
  const [balance, setBalance] = useState(0);
  const [amount, setAmount] = useState(10000);
  const [method, setMethod] = useState("visa-1234");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    let mounted = true;
    const load = async () => {
      try {
        const wallet = await walletService.fetchWallet();
        if (!mounted) return;
        setBalance(wallet.balance);
      } catch {
        if (!mounted) return;
        setBalance(0);
      }
    };
    void load();
    return () => {
      mounted = false;
    };
  }, []);

  const onConfirm = async () => {
    try {
      setSaving(true);
      await walletService.rechargeWallet({ amount, method });
      uiActions.showToast("Recharge effectuée.", "success");
    } catch {
      uiActions.showToast("Recharge impossible.", "error");
    } finally {
      setSaving(false);
    }
  };

  return (
    <>
      <style dangerouslySetInnerHTML={{ __html: pageStyles }} />
      <div id="wallet-recharge-react-root" className="w-full min-h-screen bg-white flex flex-col">
        <header className="shrink-0 pt-14 px-5 pb-4 bg-white sticky top-0 z-30">
          <div className="flex items-center gap-4">
            <Link id="back-to-wallet" href="/profile/wallet" className="w-10 h-10 flex items-center justify-center rounded-full bg-gray-50 hover:bg-gray-100 transition-colors">
              <iconify-icon icon="lucide:chevron-left" className="text-xl text-gray-900"></iconify-icon>
            </Link>
            <h1 className="text-xl font-bold text-gray-900">Recharger le portefeuille</h1>
          </div>
        </header>

        <main className="flex-1 overflow-y-auto pb-28 px-5 pt-4" style={{ viewTransitionName: "main-content" as never }}>
          <section className="bg-orange-50 border border-orange-100 rounded-[2rem] p-6 shadow-sm">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-xl bg-orange-500 text-white flex items-center justify-center"><iconify-icon icon="lucide:wallet" className="text-xl"></iconify-icon></div>
              <div><p className="text-xs text-orange-500 uppercase tracking-widest font-bold">Solde actuel</p><p id="wallet-current-balance" className="text-2xl font-black text-orange-600">{formatCFA(balance)}</p></div>
            </div>
          </section>

          <section className="mt-8">
            <h2 className="text-sm font-bold text-gray-400 uppercase tracking-widest mb-4">Choisir un montant</h2>
            <div className="grid grid-cols-3 gap-3">
              {amountOptions.map((value) => (
                <button
                  key={value}
                  type="button"
                  onClick={() => setAmount(value)}
                  className={amount === value ? "py-3 rounded-xl bg-orange-500 text-white font-bold text-sm shadow-md shadow-orange-100" : "py-3 rounded-xl bg-gray-50 text-gray-700 font-bold text-sm"}
                >
                  {value.toLocaleString("fr-FR")}
                </button>
              ))}
            </div>
          </section>

          <section className="mt-8">
            <h2 className="text-sm font-bold text-gray-400 uppercase tracking-widest mb-4">Mode de recharge</h2>
            <div className="space-y-3">
              <label className="flex items-center gap-4 p-4 rounded-xl border border-gray-100 bg-white cursor-pointer">
                <input type="radio" name="recharge-method" value="visa-1234" checked={method === "visa-1234"} onChange={(event) => setMethod(event.target.value)} className="accent-orange-500" />
                <div className="w-10 h-10 bg-slate-900 rounded-lg flex items-center justify-center shrink-0"><iconify-icon icon="logos:visa" className="text-xl"></iconify-icon></div>
                <div className="flex-1"><p className="font-bold text-sm text-gray-900">Visa</p><p className="text-xs text-gray-400">Carte bancaire</p></div>
              </label>
              <label className="flex items-center gap-4 p-4 rounded-xl border border-gray-100 bg-white cursor-pointer">
                <input type="radio" name="recharge-method" value="wallet-miam" checked={method === "wallet-miam"} onChange={(event) => setMethod(event.target.value)} className="accent-orange-500" />
                <div className="w-10 h-10 bg-amber-50 rounded-lg flex items-center justify-center shrink-0 text-amber-500"><iconify-icon icon="lucide:wallet" className="text-xl"></iconify-icon></div>
                <div className="flex-1"><p className="font-bold text-sm text-gray-900">Wallet Miam-Yum</p><p className="text-xs text-gray-400">Transfert interne</p></div>
              </label>
            </div>
          </section>
        </main>

        <div className="fixed bottom-0 left-0 w-full bg-white px-5 pt-3 pb-6 border-t border-gray-100">
          <button id="wallet-recharge-confirm" type="button" onClick={() => void onConfirm()} disabled={saving} className="w-full bg-orange-500 text-white font-extrabold py-4 rounded-[2rem] flex items-center justify-center gap-3 shadow-lg shadow-orange-100 active:scale-[0.98] transition-all disabled:opacity-70">
            <span>{saving ? "Traitement..." : "Confirmer la recharge"}</span>
            <iconify-icon icon="lucide:check-circle" className="text-xl"></iconify-icon>
          </button>
        </div>
      </div>
    </>
  );
}
