"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { supabase } from "../../../services/supabaseClient";
import * as walletService from "../../../services/wallet";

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
@keyframes fade-out { from { opacity: 1; } to { opacity: 1; } }
@keyframes fade-in { from { opacity: 1; } to { opacity: 1; } }
::view-transition-old(main-header), ::view-transition-new(main-header),
::view-transition-old(bottom-nav), ::view-transition-new(bottom-nav) {
  animation: none;
  mix-blend-mode: normal;
}`;

type WalletTx = {
  id: string;
  amount_xaf: number;
  label: string;
  created_at: string;
};

function formatCFA(value: number) {
  return `${Math.round(Math.abs(value)).toLocaleString("fr-FR")} CFA`;
}

function formatDate(value: string) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  return date.toLocaleString("fr-FR");
}

export default function Page() {
  const [balance, setBalance] = useState(0);
  const [transactions, setTransactions] = useState<WalletTx[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [retrySeed, setRetrySeed] = useState(0);

  useEffect(() => {
    let mounted = true;
    const load = async () => {
      try {
        setLoading(true);
        const wallet = await walletService.fetchWallet();
        const { data: userData } = await supabase.auth.getUser();
        const userId = userData.user?.id;
        const { data: txs } = userId
          ? await supabase
              .from("wallet_transactions")
              .select("id, amount_xaf, label, created_at")
              .eq("user_id", userId)
              .order("created_at", { ascending: false })
              .limit(10)
          : { data: [] as WalletTx[] };
        if (!mounted) return;
        setBalance(wallet.balance);
        setTransactions((txs ?? []) as WalletTx[]);
        setError(null);
      } catch {
        if (!mounted) return;
        setError("Impossible de charger le portefeuille.");
      } finally {
        if (!mounted) return;
        setLoading(false);
      }
    };
    void load();
    return () => {
      mounted = false;
    };
  }, [retrySeed]);

  return (
    <>
      <style dangerouslySetInnerHTML={{ __html: pageStyles }} />
      <div id="wallet-react-root" className="w-full min-h-screen flex flex-col bg-white">
        <header className="shrink-0 pt-14 px-5 pb-4 bg-white sticky top-0 z-30" style={{ viewTransitionName: "main-header" as never }}>
          <div className="flex items-center justify-between mb-6">
            <Link id="address-selector" href="/profile/addresses" className="flex flex-col">
              <span className="text-[10px] text-gray-400 uppercase tracking-wider font-bold">Livrer a</span>
              <div className="flex items-center gap-1">
                <iconify-icon icon="lucide:map-pin" className="text-orange-500 text-lg"></iconify-icon>
                <span className="font-bold text-gray-900">Adresse</span>
                <iconify-icon icon="lucide:chevron-down" className="text-gray-400"></iconify-icon>
              </div>
            </Link>
            <Link id="profile-link" href="/profile" className="w-10 h-10 rounded-full bg-amber-100 flex items-center justify-center overflow-hidden border-2 border-white shadow-sm"></Link>
          </div>
          <div className="relative">
            <iconify-icon icon="lucide:search" className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 text-xl"></iconify-icon>
            <input type="text" placeholder="Rechercher une transaction..." className="w-full bg-gray-100 rounded-2xl py-4 pl-12 pr-4 text-sm focus:ring-2 focus:ring-amber-200 outline-none transition-all" />
            <Link id="header-search-filter" href="/search" className="absolute right-4 top-1/2 -translate-y-1/2 text-orange-500 flex items-center justify-center">
              <iconify-icon icon="lucide:sliders-horizontal" className="text-xl"></iconify-icon>
            </Link>
          </div>
        </header>

        <main className="flex-1 overflow-y-auto pb-24" style={{ viewTransitionName: "main-content" as never }}>
          <section className="px-5 mt-6">
            <div className="bg-gradient-to-br from-[#f97316] to-[#fb923c] rounded-[2.5rem] p-8 text-white shadow-xl shadow-orange-200 overflow-hidden relative">
              <div className="relative z-10">
                <div className="flex justify-between items-start">
                  <div>
                    <p className="text-sm font-medium text-white/80 uppercase tracking-widest mb-1">Solde disponible</p>
                    <h2 id="wallet-balance" className="text-4xl font-black italic">{formatCFA(balance)}</h2>
                  </div>
                  <div className="bg-white/20 p-2 rounded-2xl backdrop-blur-md flex items-center justify-center w-12 h-12"><iconify-icon icon="lucide:wallet" className="text-2xl text-white"></iconify-icon></div>
                </div>
                <div className="mt-8 flex gap-4">
                  <Link id="top-up-primary-btn" href="/profile/wallet/recharge" className="flex-1 bg-white text-orange-600 py-3 rounded-2xl text-center font-bold text-sm shadow-sm active:scale-95 transition-transform">Recharger</Link>
                  <Link id="transfer-quick-btn" href="/profile/wallet/transfer" className="flex-1 bg-white/20 border border-white/30 text-white py-3 rounded-2xl text-center font-bold text-sm backdrop-blur-sm active:scale-95 transition-transform">Transferer</Link>
                </div>
              </div>
            </div>
          </section>

          <section className="px-5 mt-8">
            <div className="grid grid-cols-4 gap-4">
              <Link id="action-topup" href="/profile/wallet/recharge" className="flex flex-col items-center gap-2"><div className="w-14 h-14 bg-orange-50 rounded-2xl flex items-center justify-center shadow-sm"><iconify-icon icon="lucide:plus-circle" className="text-2xl text-orange-500"></iconify-icon></div><span className="text-[11px] font-bold text-gray-700">Recharger</span></Link>
              <Link id="action-send" href="/profile/wallet/transfer" className="flex flex-col items-center gap-2"><div className="w-14 h-14 bg-blue-50 rounded-2xl flex items-center justify-center shadow-sm"><iconify-icon icon="lucide:arrow-up-right" className="text-2xl text-blue-500"></iconify-icon></div><span className="text-[11px] font-bold text-gray-700">Transferer</span></Link>
              <Link id="action-request" href="/profile/wallet/request" className="flex flex-col items-center gap-2"><div className="w-14 h-14 bg-green-50 rounded-2xl flex items-center justify-center shadow-sm"><iconify-icon icon="lucide:arrow-down-left" className="text-2xl text-green-500"></iconify-icon></div><span className="text-[11px] font-bold text-gray-700">Demander</span></Link>
              <a id="action-history-details" href="#history" className="flex flex-col items-center gap-2"><div className="w-14 h-14 bg-gray-50 rounded-2xl flex items-center justify-center shadow-sm"><iconify-icon icon="lucide:more-horizontal" className="text-2xl text-gray-500"></iconify-icon></div><span className="text-[11px] font-bold text-gray-700">Historique</span></a>
            </div>
          </section>

          <section className="px-5 mt-8">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-lg font-bold text-gray-900 uppercase tracking-tight">Transactions</h3>
              <a id="view-all-link" href="#history" className="text-xs font-bold text-orange-500">Tout voir</a>
            </div>
            {error ? (
              <div className="bg-white border border-red-100 rounded-2xl p-4 flex items-center justify-between gap-3 mb-4">
                <p className="text-xs font-semibold text-red-500">{error}</p>
                <button type="button" onClick={() => setRetrySeed((v) => v + 1)} className="px-3 py-1.5 rounded-xl bg-red-500 text-white text-xs font-bold">Reessayer</button>
              </div>
            ) : null}
            {loading ? (
              <div className="text-xs text-gray-400 font-medium py-8 text-center">Chargement...</div>
            ) : null}
            {!loading && transactions.length === 0 ? (
              <div id="wallet-transactions-empty" className="bg-gray-50 border border-gray-100 rounded-[2rem] p-6 text-center">
                <p className="text-sm font-bold text-gray-900">Aucune transaction</p>
                <p className="text-xs text-gray-400 mt-1">Vos recharges et paiements apparaitront ici.</p>
              </div>
            ) : null}
            <div id="wallet-transactions-list" className="space-y-4">
              {transactions.map((tx) => (
                <div key={tx.id} className="flex items-center justify-between p-4 bg-white rounded-[1.5rem] border border-gray-100 shadow-sm">
                  <div>
                    <h4 className="font-bold text-gray-900 text-sm">{tx.label ?? "Transaction"}</h4>
                    <p className="text-[10px] text-gray-400 font-medium">{formatDate(tx.created_at)}</p>
                  </div>
                  <span className="font-bold text-gray-900">{formatCFA(tx.amount_xaf ?? 0)}</span>
                </div>
              ))}
            </div>
          </section>
        </main>

        <nav className="shrink-0 fixed bottom-0 w-full bg-white border-t border-gray-100 px-6 pt-3 pb-[34px] z-50 flex justify-between items-center" style={{ viewTransitionName: "bottom-nav" as never }}>
          <Link id="nav-home" href="/" className="flex flex-col items-center gap-1 group"><iconify-icon icon="lucide:home" className="text-2xl text-gray-300 group-hover:text-gray-500 transition-colors"></iconify-icon><span className="text-[10px] font-medium text-gray-400">Accueil</span></Link>
          <Link id="nav-search" href="/explore" className="flex flex-col items-center gap-1 group"><iconify-icon icon="lucide:search" className="text-2xl text-gray-300 group-hover:text-gray-500 transition-colors"></iconify-icon><span className="text-[10px] font-medium text-gray-400">Explorer</span></Link>
          <Link id="nav-orders" href="/orders" className="flex flex-col items-center gap-1 group"><iconify-icon icon="lucide:shopping-bag" className="text-2xl text-gray-300 group-hover:text-gray-500 transition-colors"></iconify-icon><span className="text-[10px] font-medium text-gray-400">Commandes</span></Link>
          <Link id="nav-wallet" href="/profile/wallet" className="flex flex-col items-center gap-1 group"><iconify-icon icon="lucide:wallet" className="text-2xl text-orange-500"></iconify-icon><span className="text-[10px] font-bold text-orange-500">Portefeuille</span></Link>
          <Link id="nav-profile" href="/profile" className="flex flex-col items-center gap-1 group"><iconify-icon icon="lucide:user" className="text-2xl text-gray-300 group-hover:text-gray-500 transition-colors"></iconify-icon><span className="text-[10px] font-medium text-gray-400">Profil</span></Link>
        </nav>
      </div>
    </>
  );
}
