"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { useAppShellData } from "../../../hooks/useAppShellData";
import { fetchOrderById, fetchOrders } from "../../../services/orders";
import type { Order } from "../../../types/order";

const STORAGE_KEYS = {
  lastOrderId: "miam_yum_last_order_id",
  deliveryAddressSnapshot: "miam_yum_delivery_address_snapshot",
};

const pageStyles = "\n        body {\n            font-family: 'Inter', sans-serif;\n            -webkit-font-smoothing: antialiased;\n            -moz-osx-font-smoothing: grayscale;\n        }\n        .no-scrollbar::-webkit-scrollbar {\n            display: none;\n        }\n        .no-scrollbar {\n            -ms-overflow-style: none;\n            scrollbar-width: none;\n        }\n        @view-transition { navigation: auto; }\n        ::view-transition-old(main-content) { animation: 0.25s ease-out both fade-out; }\n        ::view-transition-new(main-content) { animation: 0.25s ease-in 0.1s both fade-in; }\n        @keyframes fade-out { from { opacity: 1; } to { opacity: 0; } }\n        @keyframes fade-in { from { opacity: 0; } to { opacity: 1; } }\n        ::view-transition-old(main-header), ::view-transition-new(main-header),\n        ::view-transition-old(bottom-nav), ::view-transition-new(bottom-nav) {\n            animation: none;\n            mix-blend-mode: normal;\n        }\n        .success-checkmark {\n            animation: bounceIn 0.8s cubic-bezier(0.68, -0.55, 0.265, 1.55);\n        }\n        @keyframes bounceIn {\n            0% { transform: scale(0); opacity: 0; }\n            60% { transform: scale(1.1); opacity: 1; }\n            100% { transform: scale(1); }\n        }\n    ";

function formatCFA(value: number): string {
  return `${Math.round(value).toLocaleString("fr-FR")} CFA`;
}

function formatEta(createdAt?: string) {
  if (!createdAt) return "--:-- - --:--";
  const base = new Date(createdAt).getTime();
  if (Number.isNaN(base)) return "--:-- - --:--";
  const start = new Date(base + 25 * 60 * 1000);
  const end = new Date(base + 35 * 60 * 1000);
  const fmt = (d: Date) => d.toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" });
  return `${fmt(start)} - ${fmt(end)}`;
}

export default function Page() {
  const shell = useAppShellData();
  const [order, setOrder] = useState<Order | null>(null);
  const [addressSnapshot, setAddressSnapshot] = useState("Adresse non disponible");

  useEffect(() => {
    let mounted = true;

    const load = async () => {
      try {
        const lastOrderId = localStorage.getItem(STORAGE_KEYS.lastOrderId);
        let current: Order | null = null;

        if (lastOrderId) {
          try {
            current = await fetchOrderById(lastOrderId);
          } catch {
            current = null;
          }
        }

        if (!current) {
          const orders = await fetchOrders();
          current = orders[0] ?? null;
        }

        if (!mounted) return;
        setOrder(current);
      } catch {
        if (!mounted) return;
        setOrder(null);
      }
    };

    void load();
    return () => {
      mounted = false;
    };
  }, []);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const saved =
      window.localStorage.getItem(STORAGE_KEYS.deliveryAddressSnapshot) ??
      "Adresse non disponible";
    setAddressSnapshot(saved);
  }, []);

  const shortId = useMemo(() => (order ? `#${order.id.slice(0, 8).toUpperCase()}` : "#--"), [order]);
  const eta = useMemo(() => formatEta(order?.createdAt), [order?.createdAt]);
  const items = order?.items ?? [];
  const total = order?.total ?? 0;

  return (
    <>
      <style dangerouslySetInnerHTML={{ __html: pageStyles }} />
      <div className="w-full h-screen bg-white flex flex-col">
        <header className="shrink-0 pt-14 px-5 pb-4 bg-white sticky top-0 z-30" style={{ viewTransitionName: "main-header" as never }}>
          <div className="flex items-center justify-between mb-6">
            <Link id="address-selector" href="/profile/addresses" className="flex flex-col">
              <span className="text-[10px] text-gray-400 uppercase tracking-wider font-bold">Livrer a</span>
              <div className="flex items-center gap-1">
                <iconify-icon icon="lucide:map-pin" className="text-orange-500 text-lg"></iconify-icon>
                <span className="font-bold text-gray-900">{shell.addressLine}</span>
                <iconify-icon icon="lucide:chevron-down" className="text-gray-400"></iconify-icon>
              </div>
            </Link>
            <Link id="profile-link" href="/profile" className="w-10 h-10 rounded-full bg-amber-100 flex items-center justify-center overflow-hidden">
              {shell.profileImage ? (
                <img src={shell.profileImage} alt="Profile" className="w-full h-full object-cover" />
              ) : null}
            </Link>
          </div>

          <div className="relative">
            <iconify-icon icon="lucide:search" className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 text-xl"></iconify-icon>
            <input type="text" placeholder="Chercher restaurants, plats..." className="w-full bg-gray-100 rounded-2xl py-4 pl-12 pr-4 text-sm focus:ring-2 focus:ring-amber-200 outline-none transition-all" />
            <Link id="header-search-filter" href="/search" className="absolute right-4 top-1/2 -translate-y-1/2 text-orange-500 flex items-center justify-center">
              <iconify-icon icon="lucide:sliders-horizontal" className="text-xl"></iconify-icon>
            </Link>
          </div>
        </header>

        <main className="flex-1 overflow-y-auto pb-24 px-5" style={{ viewTransitionName: "main-content" as never }}>
          <div className="flex flex-col items-center justify-center pt-8 pb-10">
            <div className="success-checkmark w-24 h-24 bg-green-50 rounded-full flex items-center justify-center mb-6">
              <iconify-icon icon="lucide:check-circle-2" className="text-6xl text-green-500"></iconify-icon>
            </div>
            <h1 className="text-2xl font-black text-gray-900 text-center mb-2">Commande confirmee !</h1>
            <p className="text-gray-400 font-medium text-sm">Merci, votre commande <span className="text-orange-500">{shortId}</span> est en route.</p>
          </div>

          <div className="bg-orange-50 rounded-[2rem] p-6 mb-6 border border-orange-100 flex items-center justify-between">
            <div className="flex flex-col">
              <span className="text-xs text-orange-600 font-bold uppercase tracking-wider mb-1">Estimation d&apos;arrivee</span>
              <span className="text-2xl font-black text-gray-900">{eta}</span>
            </div>
            <div className="w-14 h-14 bg-white rounded-2xl flex items-center justify-center shadow-sm">
              <iconify-icon icon="lucide:clock" className="text-2xl text-orange-500"></iconify-icon>
            </div>
          </div>

          <Link id="track-order-btn" href={order ? `/orders/${order.id}/tracking` : "/orders"} className="w-full bg-orange-500 text-white font-bold py-4 rounded-2xl flex items-center justify-center gap-3 shadow-lg shadow-orange-100 mb-8 transition-transform active:scale-95">
            <iconify-icon icon="lucide:map" className="text-xl"></iconify-icon>
            <span>Suivre ma commande</span>
          </Link>

          <div className="mb-8">
            <div className="flex items-center gap-2 mb-4">
              <iconify-icon icon="lucide:map-pin" className="text-gray-400"></iconify-icon>
              <h3 className="text-sm font-bold text-gray-900">Adresse de livraison</h3>
            </div>
            <div className="bg-gray-50 rounded-2xl p-4 border border-gray-100">
              <p className="text-sm text-gray-600 leading-relaxed">{addressSnapshot}</p>
            </div>
          </div>

          <div className="mb-8">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-sm font-bold text-gray-900">Recapitulatif</h3>
              <Link id="view-details-link" href={order ? `/orders/${order.id}` : "/orders"} className="text-xs font-bold text-orange-500 uppercase">Details</Link>
            </div>
            <div className="space-y-3">
              {items.map((item) => (
                <div key={`${item.dish.id}-${item.quantity}`} className="flex items-center justify-between text-sm">
                  <span className="text-gray-500">{item.quantity}x {item.dish.name}</span>
                  <span className="font-bold text-gray-900">{formatCFA(item.dish.price * item.quantity)}</span>
                </div>
              ))}
              <div className="pt-3 border-t border-dashed border-gray-200">
                <div className="flex items-center justify-between text-base">
                  <span className="font-bold text-gray-900">Total</span>
                  <span className="font-black text-orange-600 text-lg">{formatCFA(total)}</span>
                </div>
              </div>
            </div>
          </div>

          <div className="pb-10">
            <Link id="back-home-link" href="/" className="w-full py-4 text-center font-bold text-gray-400 hover:text-gray-600 transition-colors block text-sm">
                  Retourner a l&apos;accueil
                </Link>
              </div>
        </main>

        <nav className="shrink-0 fixed bottom-0 w-full bg-white border-t border-gray-100 px-6 pt-3 pb-[34px] z-50 flex justify-between items-center" style={{ viewTransitionName: "bottom-nav" as never }}>
          <Link id="nav-home" href="/" className="flex flex-col items-center gap-1 group">
            <iconify-icon icon="lucide:home" className="text-2xl text-gray-300 group-hover:text-orange-500 transition-colors"></iconify-icon>
            <span className="text-[10px] font-medium text-gray-400 group-hover:text-orange-500">Accueil</span>
          </Link>
          <Link id="nav-search" href="/explore" className="flex flex-col items-center gap-1 group">
            <iconify-icon icon="lucide:search" className="text-2xl text-gray-300 group-hover:text-gray-500 transition-colors"></iconify-icon>
            <span className="text-[10px] font-medium text-gray-400">Explorer</span>
          </Link>
          <Link id="nav-orders" href="/orders" className="flex flex-col items-center gap-1 group">
            <iconify-icon icon="lucide:shopping-bag" className="text-2xl text-orange-500"></iconify-icon>
            <span className="text-[10px] font-bold text-orange-500">Commandes</span>
          </Link>
          <Link id="nav-wallet" href="/profile/wallet" className="flex flex-col items-center gap-1 group">
            <iconify-icon icon="lucide:wallet" className="text-2xl text-gray-300 group-hover:text-gray-500 transition-colors"></iconify-icon>
            <span className="text-[10px] font-medium text-gray-400">Portefeuille</span>
          </Link>
          <Link id="nav-profile" href="/profile" className="flex flex-col items-center gap-1 group">
            <iconify-icon icon="lucide:user" className="text-2xl text-gray-300 group-hover:text-gray-500 transition-colors"></iconify-icon>
            <span className="text-[10px] font-medium text-gray-400">Profil</span>
          </Link>
        </nav>
      </div>
    </>
  );
}

