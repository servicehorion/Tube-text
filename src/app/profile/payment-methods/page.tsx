"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import * as paymentService from "../../../services/payments";
import * as walletService from "../../../services/wallet";
import type { PaymentMethod } from "../../../types/payment";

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
::view-transition-old(main-header), ::view-transition-new(main-header),
::view-transition-old(bottom-nav), ::view-transition-new(bottom-nav) {
  animation: none;
  mix-blend-mode: normal;
}`;

function formatCFA(value: number) {
  return `${Math.round(value).toLocaleString("fr-FR")} CFA`;
}

function methodLabel(method: PaymentMethod) {
  if (method.label) return method.label;
  if (method.type === "card") return "Carte bancaire";
  if (method.type === "momo") return "Mobile Money";
  if (method.type === "wallet") return "Wallet Miam-Yum";
  return "Paiement cash";
}

export default function Page() {
  const [walletBalance, setWalletBalance] = useState(0);
  const [methods, setMethods] = useState<PaymentMethod[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [retrySeed, setRetrySeed] = useState(0);

  useEffect(() => {
    let mounted = true;
    const load = async () => {
      try {
        setLoading(true);
        const [wallet, paymentMethods] = await Promise.all([
          walletService.fetchWallet(),
          paymentService.fetchPaymentMethods(),
        ]);
        if (!mounted) return;
        setWalletBalance(wallet.balance);
        setMethods(paymentMethods);
        setError(null);
      } catch {
        if (!mounted) return;
        setError("Impossible de charger les moyens de paiement.");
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
      <div id="profile-payment-methods-react-root" className="w-full min-h-screen bg-white flex flex-col">
        <header
          className="shrink-0 pt-14 px-5 pb-4 bg-white sticky top-0 z-30"
          style={{ viewTransitionName: "main-header" as never }}
        >
          <div className="flex items-center gap-4">
            <Link
              id="back-to-profile"
              href="/profile"
              className="w-10 h-10 flex items-center justify-center rounded-full bg-gray-50 hover:bg-gray-100 transition-colors"
            >
              <iconify-icon icon="lucide:chevron-left" className="text-2xl text-gray-900"></iconify-icon>
            </Link>
            <h1 className="text-xl font-bold text-gray-900">Moyens de paiement</h1>
          </div>
        </header>

        <main
          className="flex-1 overflow-y-auto pb-28 px-5 pt-4"
          style={{ viewTransitionName: "main-content" as never }}
        >
          <section className="mb-8">
            <h2 className="text-sm font-bold text-gray-400 uppercase tracking-widest mb-4">Portefeuille</h2>
            <div className="bg-gradient-to-br from-[#f97316] to-[#fb923c] rounded-[2rem] p-6 text-white shadow-lg shadow-orange-200 overflow-hidden relative mb-4">
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-sm font-medium text-white/80 uppercase tracking-widest mb-2">
                    Solde disponible
                  </p>
                  <h3 id="wallet-balance-card" className="text-3xl font-black italic">
                    {formatCFA(walletBalance)}
                  </h3>
                </div>
                <div className="bg-white/20 p-2 rounded-xl backdrop-blur-md flex items-center justify-center w-10 h-10">
                  <iconify-icon icon="lucide:wallet" className="text-2xl text-white"></iconify-icon>
                </div>
              </div>
              <div className="mt-4">
                <Link
                  id="wallet-recharge-btn"
                  href="/profile/wallet/recharge"
                  className="inline-block bg-white text-orange-600 px-6 py-2.5 rounded-full text-xs font-bold uppercase tracking-wide shadow-md hover:bg-orange-50 active:scale-95 transition-all"
                >
                  Recharger
                </Link>
              </div>
            </div>
          </section>

          <section className="mb-8">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-sm font-bold text-gray-400 uppercase tracking-widest">
                Cartes et paiements
              </h2>
              <Link
                href="/profile/payment-methods/add"
                id="btn-add-card"
                className="text-orange-500 font-bold text-sm flex items-center gap-1"
              >
                <iconify-icon icon="lucide:plus"></iconify-icon>
                Ajouter
              </Link>
            </div>
            {error ? (
              <div className="bg-white border border-red-100 rounded-2xl p-4 flex items-center justify-between gap-3 mb-4">
                <p className="text-xs font-semibold text-red-500">{error}</p>
                <button
                  type="button"
                  onClick={() => setRetrySeed((v) => v + 1)}
                  className="px-3 py-1.5 rounded-xl bg-red-500 text-white text-xs font-bold"
                >
                  Reessayer
                </button>
              </div>
            ) : null}
            {loading ? (
              <div className="text-xs text-gray-400 font-medium py-8 text-center">Chargement...</div>
            ) : null}
            {!loading && methods.length === 0 ? (
              <div id="payment-methods-empty" className="bg-gray-50 border border-gray-100 rounded-[2rem] p-6 text-center">
                <p className="text-sm font-bold text-gray-900">Aucun moyen de paiement</p>
                <p className="text-xs text-gray-400 mt-1">
                  Ajoutez une carte ou utilisez votre portefeuille.
                </p>
              </div>
            ) : null}
            <div id="payment-methods-list" className="space-y-4">
              {methods.map((method) => (
                <div
                  key={method.id}
                  className="bg-white rounded-2xl p-4 border border-gray-100 flex items-center gap-3"
                >
                  <div className="w-10 h-10 rounded-xl bg-gray-50 flex items-center justify-center">
                    <iconify-icon
                      icon={
                        method.type === "momo"
                          ? "lucide:smartphone"
                          : method.type === "wallet"
                            ? "lucide:wallet"
                            : "lucide:credit-card"
                      }
                      className="text-xl text-gray-500"
                    ></iconify-icon>
                  </div>
                  <div className="flex-1">
                    <p className="text-sm font-bold text-gray-900">{methodLabel(method)}</p>
                    <p className="text-xs text-gray-400">
                      {method.last4 ? `•••• ${method.last4}` : method.type.toUpperCase()}
                    </p>
                  </div>
                  {method.isDefault ? (
                    <span className="text-[10px] px-2 py-1 rounded-full bg-orange-50 text-orange-500 font-bold uppercase">
                      Par défaut
                    </span>
                  ) : null}
                </div>
              ))}
            </div>
          </section>
        </main>

        <nav
          className="shrink-0 fixed bottom-0 w-full bg-white border-t border-gray-100 px-6 pt-3 pb-[34px] z-50 flex justify-between items-center"
          style={{ viewTransitionName: "bottom-nav" as never }}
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
          <Link
            id="nav-wallet"
            href="/profile/wallet"
            className="flex flex-col items-center gap-1 group"
          >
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
