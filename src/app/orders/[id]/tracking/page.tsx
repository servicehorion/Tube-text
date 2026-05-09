"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import BottomNav from "../../../../components/ui/BottomNav";
import { fetchOrderTracking } from "../../../../services/orders";
import type { Order, OrderStatus, OrderTimelineEvent } from "../../../../types/order";

const pageStyles =
  "\n        body {\n            font-family: 'Inter', sans-serif;\n            -webkit-font-smoothing: antialiased;\n            -moz-osx-font-smoothing: grayscale;\n        }\n        .no-scrollbar::-webkit-scrollbar {\n            display: none;\n        }\n        .no-scrollbar {\n            -ms-overflow-style: none;\n            scrollbar-width: none;\n        }\n        @view-transition {\n            navigation: auto;\n        }\n        ::view-transition-old(main-content) {\n            animation: 0.25s ease-out both fade-out;\n        }\n        ::view-transition-new(main-content) {\n            animation: 0.25s ease-in 0.1s both fade-in;\n        }\n        @keyframes fade-out {\n            from {\n                opacity: 1;\n            }\n            to {\n                opacity: 0;\n            }\n        }\n        @keyframes fade-in {\n            from {\n                opacity: 0;\n            }\n            to {\n                opacity: 1;\n            }\n        }\n        ::view-transition-old(main-header),\n        ::view-transition-new(main-header),\n        ::view-transition-old(bottom-nav),\n        ::view-transition-new(bottom-nav) {\n            animation: none;\n            mix-blend-mode: normal;\n        }\n\n        .map-bg {\n            background: \n                radial-gradient(circle at 50% 50%, rgba(249, 115, 22, 0.05) 0%, transparent 50%),\n                repeating-linear-gradient(45deg, #f9fafb 0px, #f9fafb 2px, transparent 2px, transparent 10px),\n                repeating-linear-gradient(-45deg, #f9fafb 0px, #f9fafb 2px, transparent 2px, transparent 10px);\n            background-color: #ffffff;\n        }\n    ";

const STATUS_ORDER: OrderStatus[] = [
  "pending",
  "confirmed",
  "preparing",
  "on_the_way",
  "delivered",
];

const STATUS_LABEL: Record<OrderStatus, string> = {
  pending: "En attente",
  confirmed: "Commande confirmée",
  preparing: "Préparation",
  on_the_way: "En route vers vous",
  delivered: "Livrée",
  cancelled: "Annulée",
};

function formatTime(iso?: string) {
  if (!iso) return "--:--";
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "--:--";
  return date.toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" });
}

function normalizeTimeline(order: Order): OrderTimelineEvent[] {
  const byStatus = new Map<OrderStatus, OrderTimelineEvent>();
  for (const event of order.timeline ?? []) {
    byStatus.set(event.status, event);
  }
  return STATUS_ORDER.map((status) => {
    const existing = byStatus.get(status);
    return existing ?? { status, timestamp: "" };
  });
}

export default function Page() {
  const params = useParams<{ id: string }>();
  const orderId = String(params?.id ?? "");
  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [retrySeed, setRetrySeed] = useState(0);

  useEffect(() => {
    let mounted = true;
    if (!orderId) {
      setLoading(false);
      setOrder(null);
      setError("Commande introuvable.");
      return () => {
        mounted = false;
      };
    }

    const load = async () => {
      try {
        setLoading(true);
        setError(null);
        const data = await fetchOrderTracking(orderId);
        if (!mounted) return;
        setOrder(data);
      } catch {
        if (!mounted) return;
        setOrder(null);
        setError("Impossible de charger le suivi.");
      } finally {
        if (!mounted) return;
        setLoading(false);
      }
    };

    void load();
    const timer = window.setInterval(() => {
      void load();
    }, 15000);
    return () => {
      mounted = false;
      window.clearInterval(timer);
    };
  }, [orderId, retrySeed]);

  const timeline = useMemo(() => (order ? normalizeTimeline(order) : []), [order]);
  const currentIndex = useMemo(() => {
    if (!order) return -1;
    const byStatus = timeline.findIndex((item) => item.status === order.status);
    return byStatus >= 0 ? byStatus : 0;
  }, [order, timeline]);

  const eta = useMemo(() => {
    if (!order?.createdAt) return "--:--";
    const base = new Date(order.createdAt).getTime();
    if (Number.isNaN(base)) return "--:--";
    const etaDate = new Date(base + 30 * 60 * 1000);
    return etaDate.toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" });
  }, [order?.createdAt]);

  return (
    <>
      <style dangerouslySetInnerHTML={{ __html: pageStyles }} />
      <div className="w-full h-screen bg-white flex flex-col">
        <header
          className="shrink-0 pt-14 px-5 pb-4 bg-white sticky top-0 z-30"
          style={{ viewTransitionName: "main-header" as never }}
        >
          <div className="flex items-center gap-4">
            <Link
              id="back-to-confirmation"
              href={`/orders/${orderId}`}
              className="w-10 h-10 rounded-2xl bg-gray-100 flex items-center justify-center"
            >
              <iconify-icon
                icon="lucide:chevron-left"
                className="text-xl text-gray-900"
              ></iconify-icon>
            </Link>
            <h1 className="text-xl font-bold text-gray-900">Suivi de commande</h1>
          </div>
        </header>

        <main
          className="flex-1 relative flex flex-col"
          style={{ viewTransitionName: "main-content" as never }}
        >
          <div className="flex-1 map-bg relative">
            <div className="absolute top-1/4 left-1/3 w-32 h-32 border-4 border-orange-100 rounded-full animate-pulse"></div>

            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2">
              <div className="relative flex flex-col items-center">
                <div className="bg-orange-500 text-white p-2 rounded-xl shadow-lg mb-1">
                  <iconify-icon icon="lucide:bike" className="text-xl"></iconify-icon>
                </div>
                <div className="w-3 h-3 bg-orange-500 rounded-full border-2 border-white"></div>
              </div>
            </div>

            <div className="absolute top-1/4 left-1/4">
              <div className="bg-gray-900 text-white p-2 rounded-xl shadow-lg">
                <iconify-icon icon="lucide:home" className="text-xl"></iconify-icon>
              </div>
            </div>

            <div className="absolute top-4 left-5 right-5">
              <div className="bg-white rounded-3xl p-4 shadow-xl border border-gray-100 flex items-center justify-between">
                <div className="flex flex-col">
                  <span className="text-[10px] text-gray-400 font-bold uppercase tracking-widest">
                    Arrivée prévue
                  </span>
                  <span className="text-2xl font-black text-gray-900">{eta}</span>
                </div>
                <div className="w-12 h-12 bg-amber-50 rounded-2xl flex items-center justify-center">
                  <iconify-icon icon="lucide:timer" className="text-2xl text-orange-500"></iconify-icon>
                </div>
              </div>
            </div>
          </div>

          <div className="shrink-0 bg-white rounded-t-[2.5rem] shadow-[0_-10px_40px_rgba(0,0,0,0.05)] px-6 pt-8 pb-32">
            {loading ? (
              <div className="text-sm text-gray-400 font-medium">Chargement du suivi…</div>
            ) : null}
            {!loading && error ? (
              <div className="bg-white border border-red-100 rounded-2xl p-4 flex items-center justify-between gap-3">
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

            {!loading && !error && order ? (
              <>
                <div className="flex items-center justify-between mb-8">
                  <div className="flex items-center gap-4">
                    <div className="relative">
                      <div className="w-14 h-14 rounded-2xl bg-gray-100 overflow-hidden">
                        {order.restaurant.imageUrl ? (
                          <img
                            src={order.restaurant.imageUrl}
                            alt={order.restaurant.name}
                            className="w-full h-full object-cover"
                          />
                        ) : null}
                      </div>
                      <div className="absolute -bottom-1 -right-1 bg-green-500 w-4 h-4 rounded-full border-2 border-white"></div>
                    </div>
                    <div className="flex flex-col">
                      <h3 className="font-bold text-gray-900">{order.restaurant.name}</h3>
                      <div className="flex items-center gap-1">
                        <iconify-icon
                          icon="lucide:clock-3"
                          className="text-amber-500 text-xs"
                        ></iconify-icon>
                        <span className="text-xs font-bold text-gray-500">
                          {STATUS_LABEL[order.status]}
                        </span>
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <Link
                      id="call-driver"
                      href="/support"
                      className="w-12 h-12 rounded-2xl bg-gray-50 border border-gray-100 flex items-center justify-center text-gray-900"
                    >
                      <iconify-icon icon="lucide:phone" className="text-xl"></iconify-icon>
                    </Link>
                    <Link
                      id="message-driver"
                      href="/support"
                      className="w-12 h-12 rounded-2xl bg-orange-500 text-white shadow-lg shadow-orange-100 flex items-center justify-center"
                    >
                      <iconify-icon
                        icon="lucide:message-circle"
                        className="text-xl"
                      ></iconify-icon>
                    </Link>
                  </div>
                </div>

                <div className="space-y-6">
                  {timeline.map((event, index) => {
                    const isActive = index <= currentIndex;
                    const isLast = index === timeline.length - 1;
                    return (
                      <div key={event.status} className="flex gap-4 relative">
                        {!isLast ? (
                          <div
                            className={`absolute left-[7px] top-4 h-[calc(100%+14px)] w-[2px] ${
                              isActive ? "bg-orange-400" : "bg-gray-200"
                            }`}
                          ></div>
                        ) : null}
                        <div
                          className={`z-10 w-4 h-4 rounded-full border-2 border-white mt-1 shadow-sm ${
                            isActive ? "bg-orange-500" : "bg-gray-200"
                          }`}
                        ></div>
                        <div className="flex-1 pb-2">
                          <h4
                            className={`font-bold text-sm ${
                              isActive ? "text-gray-900" : "text-gray-400"
                            }`}
                          >
                            {STATUS_LABEL[event.status]}
                          </h4>
                          <p
                            className={`text-xs mt-0.5 ${
                              isActive ? "text-gray-500" : "text-gray-300"
                            }`}
                          >
                            {event.timestamp
                              ? `Mis à jour à ${formatTime(event.timestamp)}`
                              : "En attente"}
                          </p>
                        </div>
                      </div>
                    );
                  })}
                </div>

                <div className="mt-8 pt-6 border-t border-gray-100 flex justify-between items-center">
                  <div className="flex flex-col">
                    <span className="text-[10px] text-gray-400 font-bold uppercase">
                      N° de commande
                    </span>
                    <span className="text-sm font-bold text-gray-900">
                      #{order.id.slice(0, 8).toUpperCase()}
                    </span>
                  </div>
                  <Link
                    id="view-order-details"
                    href={`/orders/${order.id}`}
                    className="text-xs font-bold text-orange-500 uppercase tracking-wide"
                  >
                    Détails
                  </Link>
                </div>
              </>
            ) : null}
          </div>
        </main>

        <BottomNav active="orders" />
      </div>
    </>
  );
}
