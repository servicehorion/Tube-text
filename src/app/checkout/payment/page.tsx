"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState, useSyncExternalStore } from "react";
import * as paymentService from "../../../services/payments";
import * as walletService from "../../../services/wallet";
import { cartActions, cartStore } from "../../../store/cartStore";
import { ordersActions } from "../../../store/ordersStore";
import { uiActions } from "../../../store/uiStore";
import { userActions, userStore } from "../../../store/userStore";
import type { PaymentMethod } from "../../../types/payment";

const STORAGE_KEYS = {
  selectedAddressId: "miam_yum_selected_address",
  deliveryInstructions: "miam_yum_delivery_instructions",
  lastOrderId: "miam_yum_last_order_id",
  paymentMethod: "miam_yum_payment_method",
  paymentMethodId: "miam_yum_payment_method_id",
  paymentMethodLabel: "miam_yum_payment_method_label",
  deliveryAddressSnapshot: "miam_yum_delivery_address_snapshot",
};

const pageStyles = "\n        body {\n            font-family: 'Inter', sans-serif;\n            -webkit-font-smoothing: antialiased;\n            -moz-osx-font-smoothing: grayscale;\n        }\n        .no-scrollbar::-webkit-scrollbar {\n            display: none;\n        }\n        .no-scrollbar {\n            -ms-overflow-style: none;\n            scrollbar-width: none;\n        }\n        @view-transition {\n            navigation: auto;\n        }\n        ::view-transition-old(main-content) { animation: 0.25s ease-out both fade-out; }\n        ::view-transition-new(main-content) { animation: 0.25s ease-in 0.1s both fade-in; }\n        @keyframes fade-out { from { opacity: 1; } to { opacity: 0; } }\n        @keyframes fade-in { from { opacity: 0; } to { opacity: 1; } }\n    ";

function formatCFA(value: number): string {
  return `${Math.round(value).toLocaleString("fr-FR")} CFA`;
}

function methodLabel(method: PaymentMethod): string {
  if (method.label) return method.label;
  if (method.type === "wallet") return "Wallet Miam-Yum";
  if (method.type === "momo") return "Mobile Money";
  if (method.type === "cash") return "Paiement cash";
  return method.last4 ? `Carte •••• ${method.last4}` : "Carte bancaire";
}

export default function Page() {
  const router = useRouter();
  const { cart } = useSyncExternalStore(cartStore.subscribe, cartStore.getState, cartStore.getState);
  const { addresses } = useSyncExternalStore(userStore.subscribe, userStore.getState, userStore.getState);
  const [methods, setMethods] = useState<PaymentMethod[]>([]);
  const [walletBalance, setWalletBalance] = useState(0);
  const [selectedMethod, setSelectedMethod] = useState("wallet");
  const [pending, setPending] = useState(false);

  useEffect(() => {
    void cartActions.hydrate();
    void userActions.hydrate();
  }, []);

  useEffect(() => {
    let mounted = true;
    const hydratePayment = async () => {
      try {
        const [paymentMethods, wallet] = await Promise.all([
          paymentService.fetchPaymentMethods().catch(() => []),
          walletService.fetchWallet().catch(() => ({ balance: 0, currency: "XAF" })),
        ]);
        if (!mounted) return;
        setMethods(paymentMethods);
        setWalletBalance(wallet.balance);

        const stored = localStorage.getItem(STORAGE_KEYS.paymentMethod);
        if (stored) {
          setSelectedMethod(stored);
          return;
        }
        const preferred = paymentMethods.find((entry) => entry.isDefault);
        if (preferred) {
          setSelectedMethod(`pm:${preferred.id}`);
        }
      } catch {
        if (!mounted) return;
        setMethods([]);
        setWalletBalance(0);
      }
    };
    void hydratePayment();
    return () => {
      mounted = false;
    };
  }, []);

  const { momoMethods, cardMethods, walletMethod } = useMemo(() => {
    const momo = methods.filter((entry) => entry.type === "momo");
    const cards = methods.filter((entry) => entry.type === "card");
    const wallet = methods.find((entry) => entry.type === "wallet") ?? null;
    return { momoMethods: momo, cardMethods: cards, walletMethod: wallet };
  }, [methods]);

  const onConfirmPayment = async () => {
    if (!cart || cart.items.length === 0) {
      uiActions.showToast("Panier vide.", "error");
      router.push("/cart");
      return;
    }

    const selectedAddressId = localStorage.getItem(STORAGE_KEYS.selectedAddressId);
    const selectedAddress = addresses.find((entry) => entry.id === selectedAddressId) ?? null;
    const paymentMethodId = selectedMethod.startsWith("pm:") ? selectedMethod.replace("pm:", "") : walletMethod?.id ?? null;
    const selectedPm = methods.find((entry) => entry.id === paymentMethodId);
    const paymentLabel = selectedPm ? methodLabel(selectedPm) : selectedMethod === "wallet" ? "Wallet Miam-Yum" : "Mode de paiement";

    try {
      setPending(true);
      uiActions.setLoading(true);

      localStorage.setItem(STORAGE_KEYS.paymentMethod, selectedMethod);
      localStorage.setItem(STORAGE_KEYS.paymentMethodId, paymentMethodId ?? "");
      localStorage.setItem(STORAGE_KEYS.paymentMethodLabel, paymentLabel);

      if (selectedAddress) {
        const snapshot = [selectedAddress.line1, selectedAddress.line2, selectedAddress.city, selectedAddress.postalCode, selectedAddress.country]
          .filter(Boolean)
          .join(", ");
        localStorage.setItem(STORAGE_KEYS.deliveryAddressSnapshot, snapshot);
      }

      await paymentService.createPaymentIntent(cart.total);
      const created = await ordersActions.create(
        { items: cart.items, total: cart.total },
        {
          deliveryAddressId: selectedAddress?.id ?? null,
          deliveryAddress: selectedAddress,
          paymentMethodId,
          paymentMethodLabel: paymentLabel,
        }
      );

      if (created?.id) {
        localStorage.setItem(STORAGE_KEYS.lastOrderId, created.id);
      }

      await cartActions.clearCart();
      uiActions.showToast("Paiement valide.", "success");
      router.push("/checkout/confirmation");
    } catch {
      uiActions.showToast("Echec du paiement. Reessayez.", "error");
    } finally {
      setPending(false);
      uiActions.setLoading(false);
    }
  };

  return (
    <>
      <style dangerouslySetInnerHTML={{ __html: pageStyles }} />
      <div id="checkout-payment-react-root" className="w-full min-h-screen bg-white flex flex-col">
        <main className="flex-1 flex flex-col overflow-y-auto" style={{ viewTransitionName: "main-content" as never }}>
          <header className="shrink-0 pt-14 px-5 pb-4 flex items-center justify-between">
            <Link id="back-to-address" href="/checkout" className="w-10 h-10 rounded-full border border-gray-100 flex items-center justify-center text-gray-900"><iconify-icon icon="lucide:arrow-left" className="text-xl"></iconify-icon></Link>
            <h1 className="text-lg font-bold text-gray-900 tracking-tight">Modes de paiement</h1>
            <div className="w-10"></div>
          </header>

          <div className="px-5 mt-4 flex-1 pb-32">
            <div className="bg-orange-50 rounded-[2rem] p-6 mb-8"><div className="flex justify-between items-center"><span className="text-gray-600 text-sm">Total à payer</span><span id="payment-total" className="text-2xl font-black text-orange-600">{formatCFA(cart?.total ?? 0)}</span></div></div>

            <section className="mb-8">
              <h2 className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-4 px-1">PORTEFEUILLE</h2>
              <label className="block relative p-5 rounded-[2rem] bg-gradient-to-br from-orange-500 to-amber-500 text-white shadow-lg shadow-orange-100 cursor-pointer overflow-hidden group active:scale-[0.98] transition-transform">
                <input id="payment-radio-wallet" type="radio" name="payment-method" value="wallet" checked={selectedMethod === "wallet"} onChange={(event) => setSelectedMethod(event.target.value)} className="absolute top-5 right-5 w-5 h-5 accent-white cursor-pointer" />
                <div className="flex items-start gap-4">
                  <div className="w-12 h-12 rounded-2xl bg-white/20 backdrop-blur-sm flex items-center justify-center"><iconify-icon icon="lucide:wallet" className="text-2xl text-white"></iconify-icon></div>
                  <div className="flex-1"><p className="font-bold text-lg">Wallet Miam-Yum</p><p className="text-orange-100 text-sm font-medium">Solde: {formatCFA(walletBalance)}</p><Link href="/profile/wallet/recharge" className="inline-block mt-4 px-6 py-2 bg-white text-orange-600 rounded-xl text-xs font-bold shadow-sm">Recharger</Link></div>
                </div>
              </label>
            </section>

            <section className="mb-8">
              <h2 className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-4 px-1">MOBILE MONEY</h2>
              <div className="space-y-3">
                {(momoMethods.length ? momoMethods : [{ id: "mtn-fallback", type: "momo" as const, label: "MTN Money" }, { id: "airtel-fallback", type: "momo" as const, label: "Airtel Money" }]).map((method) => {
                  const value = `pm:${method.id}`;
                  return (
                    <label key={method.id} className="flex items-center gap-4 p-4 rounded-[1.75rem] border border-gray-100 bg-white hover:border-orange-200 transition-colors cursor-pointer group">
                      <input type="radio" name="payment-method" value={value} checked={selectedMethod === value} onChange={(event) => setSelectedMethod(event.target.value)} className="w-5 h-5 accent-orange-500" />
                      <div className="w-12 h-12 rounded-2xl bg-[#ffcb05]/10 flex items-center justify-center shrink-0"><iconify-icon icon="material-symbols:account-balance-wallet" className="text-2xl text-[#ffcb05]"></iconify-icon></div>
                      <div className="flex-1"><p className="font-bold text-sm text-gray-900">{method.label ?? "Mobile Money"}</p><p className="text-[10px] text-gray-400 uppercase tracking-wider font-semibold">Paiement par mobile money</p></div>
                    </label>
                  );
                })}
              </div>
            </section>

            <section className="mb-8">
              <div className="flex items-center justify-between mb-4 px-1"><h2 className="text-xs font-bold text-gray-400 uppercase tracking-widest">CARTES BANCAIRES</h2><Link id="payment-add-card" href="/profile/payment-methods/add" className="text-[10px] font-bold text-orange-500 uppercase tracking-wide">Ajouter</Link></div>
              <div className="space-y-3">
                {cardMethods.slice(0, 2).map((method) => {
                  const value = `pm:${method.id}`;
                  return (
                    <label key={method.id} className="flex items-center gap-4 p-4 rounded-[1.75rem] border border-gray-100 bg-white hover:border-orange-200 transition-colors cursor-pointer group">
                      <input type="radio" name="payment-method" value={value} checked={selectedMethod === value} onChange={(event) => setSelectedMethod(event.target.value)} className="w-5 h-5 accent-orange-500" />
                      <div className="w-12 h-8 bg-slate-900 rounded-lg flex items-center justify-center shrink-0"><iconify-icon icon="logos:visa" className="text-2xl"></iconify-icon></div>
                      <div className="flex-1"><p className="font-bold text-sm text-gray-900">{method.label ?? "Carte bancaire"}</p><p className="text-xs text-gray-400">{method.last4 ? `•••• •••• •••• ${method.last4}` : "•••• •••• ••••"}</p></div>
                    </label>
                  );
                })}
              </div>
            </section>
          </div>

          <div className="fixed bottom-24 left-0 w-full px-5 pb-6 bg-white pt-2 border-t border-gray-50 z-40">
            <button id="cta-complete-payment" onClick={() => void onConfirmPayment()} disabled={pending} className="w-full bg-orange-500 text-white font-extrabold py-5 rounded-[2rem] flex items-center justify-center gap-3 shadow-lg shadow-orange-100 active:scale-[0.98] transition-all"><span>{pending ? "Paiement en cours..." : "Confirmer et Payer"}</span><iconify-icon icon="lucide:check-circle" className="text-xl"></iconify-icon></button>
          </div>
        </main>

        <nav className="shrink-0 fixed bottom-0 w-full bg-white border-t border-gray-100 px-6 pt-3 pb-[34px] z-50 flex justify-between items-center">
          <Link id="nav-home" href="/" className="flex flex-col items-center gap-1 group"><iconify-icon icon="lucide:home" className="text-2xl text-gray-300 group-hover:text-gray-500 transition-colors"></iconify-icon><span className="text-[10px] font-medium text-gray-400">Accueil</span></Link>
          <Link id="nav-search" href="/explore" className="flex flex-col items-center gap-1 group"><iconify-icon icon="lucide:search" className="text-2xl text-gray-300 group-hover:text-gray-500 transition-colors"></iconify-icon><span className="text-[10px] font-medium text-gray-400">Explorer</span></Link>
          <Link id="nav-orders" href="/orders" className="flex flex-col items-center gap-1 group"><iconify-icon icon="lucide:shopping-bag" className="text-2xl text-orange-500"></iconify-icon><span className="text-[10px] font-bold text-orange-500">Commandes</span></Link>
          <Link id="nav-wallet" href="/profile/wallet" className="flex flex-col items-center gap-1 group"><iconify-icon icon="lucide:wallet" className="text-2xl text-gray-300 group-hover:text-gray-500 transition-colors"></iconify-icon><span className="text-[10px] font-medium text-gray-400">Portefeuille</span></Link>
          <Link id="nav-profile" href="/profile" className="flex flex-col items-center gap-1 group"><iconify-icon icon="lucide:user" className="text-2xl text-gray-300 group-hover:text-gray-500 transition-colors"></iconify-icon><span className="text-[10px] font-medium text-gray-400">Profil</span></Link>
        </nav>
      </div>
    </>
  );
}

