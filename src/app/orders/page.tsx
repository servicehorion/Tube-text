"use client";

import { useEffect, useMemo, useState } from "react";
import OrderCard from "../../components/orders/OrderCard";
import AppHeader from "../../components/ui/AppHeader";
import BottomNav from "../../components/ui/BottomNav";
import { useOrders } from "../../hooks/useOrders";
import { ordersActions } from "../../store/ordersStore";
import { useAuth } from "../../hooks/useAuth";

// Page-specific styles (from Superdesign export)
const pageStyles =
  "\n        body {\n            font-family: 'Inter', sans-serif;\n            -webkit-font-smoothing: antialiased;\n            -moz-osx-font-smoothing: grayscale;\n        }\n        .no-scrollbar::-webkit-scrollbar {\n            display: none;\n        }\n        .no-scrollbar {\n            -ms-overflow-style: none;\n            scrollbar-width: none;\n        }\n        @view-transition { navigation: auto; }\n        ::view-transition-old(main-content) {\n            animation: 0.25s ease-out both fade-out;\n        }\n        ::view-transition-new(main-content) {\n            animation: 0.25s ease-in 0.1s both fade-in;\n        }\n        @keyframes fade-out { from { opacity: 1; } to { opacity: 0; } }\n        @keyframes fade-in { from { opacity: 0; } to { opacity: 1; } }\n        ::view-transition-old(main-header), ::view-transition-new(main-header),\n        ::view-transition-old(bottom-nav), ::view-transition-new(bottom-nav) {\n            animation: none;\n            mix-blend-mode: normal;\n        }\n        html {\n            background-color: #ffffff;\n        }\n    ";

type Tab = "history" | "active" | "cancelled";

function filterOrders<T extends { status: string }>(orders: T[], tab: Tab) {
  if (tab === "history") return orders;
  if (tab === "cancelled") return orders.filter((o) => o.status === "cancelled");
  return orders.filter((o) => o.status !== "cancelled" && o.status !== "delivered");
}

export default function Page() {
  const { orders, status } = useOrders();
  const { user } = useAuth();
  const [tab, setTab] = useState<Tab>("history");
  const [loadError, setLoadError] = useState<string | null>(null);
  const [retrySeed, setRetrySeed] = useState(0);

  useEffect(() => {
    ordersActions
      .hydrate()
      .then(() => setLoadError(null))
      .catch(() => setLoadError("Impossible de charger vos commandes."));
  }, [retrySeed]);

  const visibleOrders = useMemo(() => filterOrders(orders, tab), [orders, tab]);

  return (
    <>
      <style dangerouslySetInnerHTML={{ __html: pageStyles }} />
      <div id="orders-react-root" className="w-full min-h-screen bg-white flex flex-col">
        <AppHeader
          profileImage={user?.avatarUrl}
          searchPlaceholder="Chercher restaurants, plats..."
          showSearch={true}
        />

        <main
          className="flex-1 overflow-y-auto pb-32 px-5"
          style={{ viewTransitionName: "main-content" as never }}
        >
          <div className="flex items-center justify-between mt-6 mb-6">
            <h1 className="text-2xl font-extrabold text-gray-900">Mes Commandes</h1>
            <button className="text-orange-500 bg-orange-50 p-2 rounded-xl">
              <iconify-icon icon="lucide:history" className="text-xl"></iconify-icon>
            </button>
          </div>

          <div className="flex gap-4 mb-8 overflow-x-auto no-scrollbar">
            <button
              onClick={() => setTab("history")}
              className={
                tab === "history"
                  ? "whitespace-nowrap px-6 py-2.5 bg-orange-500 text-white rounded-full text-sm font-bold shadow-sm shadow-orange-100"
                  : "whitespace-nowrap px-6 py-2.5 bg-gray-100 text-gray-500 rounded-full text-sm font-bold"
              }
            >
              Historique
            </button>
            <button
              onClick={() => setTab("active")}
              className={
                tab === "active"
                  ? "whitespace-nowrap px-6 py-2.5 bg-orange-500 text-white rounded-full text-sm font-bold shadow-sm shadow-orange-100"
                  : "whitespace-nowrap px-6 py-2.5 bg-gray-100 text-gray-500 rounded-full text-sm font-bold"
              }
            >
              En cours
            </button>
            <button
              onClick={() => setTab("cancelled")}
              className={
                tab === "cancelled"
                  ? "whitespace-nowrap px-6 py-2.5 bg-orange-500 text-white rounded-full text-sm font-bold shadow-sm shadow-orange-100"
                  : "whitespace-nowrap px-6 py-2.5 bg-gray-100 text-gray-500 rounded-full text-sm font-bold"
              }
            >
              Annulé
            </button>
          </div>

          <div className="space-y-6">
            {loadError ? (
              <div className="bg-white border border-red-100 rounded-2xl p-4 flex items-center justify-between gap-3">
                <p className="text-xs font-semibold text-red-500">{loadError}</p>
                <button
                  type="button"
                  onClick={() => setRetrySeed((v) => v + 1)}
                  className="px-3 py-1.5 rounded-xl bg-red-500 text-white text-xs font-bold"
                >
                  Reessayer
                </button>
              </div>
            ) : null}
            {status === "loading" ? (
              <div className="text-xs text-gray-400 font-medium py-8 text-center">Chargement...</div>
            ) : null}
            {visibleOrders.map((order) => (
              <OrderCard key={order.id} order={order} />
            ))}
            {status !== "loading" && visibleOrders.length === 0 ? (
              <div className="text-xs text-gray-400 font-medium py-8 text-center">
                Aucune commande.
              </div>
            ) : null}
          </div>
        </main>

        <BottomNav active="orders" />
      </div>
    </>
  );
}
