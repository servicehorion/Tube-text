"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import AppHeader from "../../../components/ui/AppHeader";
import BottomNav from "../../../components/ui/BottomNav";
import { fetchOrderById } from "../../../services/orders";
import type { Order } from "../../../types/order";

const pageStyles =
  "\n        body {\n            font-family: 'Inter', sans-serif;\n            -webkit-font-smoothing: antialiased;\n            -moz-osx-font-smoothing: grayscale;\n        }\n        .no-scrollbar::-webkit-scrollbar {\n            display: none;\n        }\n        .no-scrollbar {\n            -ms-overflow-style: none;\n            scrollbar-width: none;\n        }\n        @view-transition {\n            navigation: auto;\n        }\n        ::view-transition-old(main-content) {\n            animation: 0.25s ease-out both fade-out;\n        }\n        ::view-transition-new(main-content) {\n            animation: 0.25s ease-in 0.1s both fade-in;\n        }\n        @keyframes fade-out {\n            from {\n                opacity: 1;\n            }\n            to {\n                opacity: 0;\n            }\n        }\n        @keyframes fade-in {\n            from {\n                opacity: 0;\n            }\n            to {\n                opacity: 1;\n            }\n        }\n        ::view-transition-old(main-header),\n        ::view-transition-new(main-header),\n        ::view-transition-old(bottom-nav),\n        ::view-transition-new(bottom-nav) {\n            animation: none;\n            mix-blend-mode: normal;\n        }\n    ";

const STATUS_LABEL: Record<Order["status"], string> = {
  pending: "En cours",
  confirmed: "Confirmée",
  preparing: "Préparation",
  on_the_way: "En route",
  delivered: "Terminée",
  cancelled: "Annulée",
};

const STATUS_CLASS: Record<Order["status"], string> = {
  pending: "bg-orange-100 text-orange-600",
  confirmed: "bg-orange-100 text-orange-600",
  preparing: "bg-orange-100 text-orange-600",
  on_the_way: "bg-orange-100 text-orange-600",
  delivered: "bg-green-100 text-green-600",
  cancelled: "bg-gray-100 text-gray-500",
};

function formatDate(iso?: string) {
  if (!iso) return "--";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "--";
  return d.toLocaleString("fr-FR", {
    day: "2-digit",
    month: "long",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function formatCFA(value: number) {
  return `${Math.round(value).toLocaleString("fr-FR")} CFA`;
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
        const data = await fetchOrderById(orderId);
        if (!mounted) return;
        setOrder(data);
      } catch {
        if (!mounted) return;
        setOrder(null);
        setError("Impossible de charger cette commande.");
      } finally {
        if (!mounted) return;
        setLoading(false);
      }
    };

    void load();
    return () => {
      mounted = false;
    };
  }, [orderId, retrySeed]);

  const subtotal = useMemo(
    () => order?.items.reduce((sum, item) => sum + item.dish.price * item.quantity, 0) ?? 0,
    [order?.items]
  );
  const deliveryFee = useMemo(() => {
    if (!order) return 0;
    const raw = order.total - subtotal;
    return raw > 0 ? raw : 0;
  }, [order, subtotal]);
  const total = order?.total ?? 0;

  return (
    <>
      <style dangerouslySetInnerHTML={{ __html: pageStyles }} />
      <div className="w-full min-h-screen bg-white flex flex-col">
        <AppHeader showSearch={true} />

        <main
          className="flex-1 overflow-y-auto pb-24"
          style={{ viewTransitionName: "main-content" as never }}
        >
          <div className="px-5 mt-4 mb-6 flex items-center gap-4">
            <Link
              id="back-to-history"
              href="/orders"
              className="w-10 h-10 rounded-full bg-gray-100 flex items-center justify-center"
            >
              <iconify-icon
                icon="lucide:chevron-left"
                className="text-xl text-gray-900"
              ></iconify-icon>
            </Link>
            <h1 className="text-xl font-bold text-gray-900">
              Commande {order ? `#${order.id.slice(0, 8).toUpperCase()}` : "#--"}
            </h1>
          </div>

          {loading ? (
            <section className="px-5 py-10 text-center text-sm font-medium text-gray-400">
              Chargement...
            </section>
          ) : null}

          {!loading && error ? (
            <section className="px-5">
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
            </section>
          ) : null}

          {!loading && !error && order ? (
            <>
              <section className="px-5 mb-8">
                <div className="bg-white rounded-3xl p-4 border border-gray-100 shadow-sm flex items-center gap-4">
                  <div className="w-16 h-16 rounded-2xl overflow-hidden shrink-0 bg-gray-100">
                    {order.restaurant.imageUrl ? (
                      <img
                        src={order.restaurant.imageUrl}
                        alt={order.restaurant.name}
                        className="w-full h-full object-cover"
                      />
                    ) : null}
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center justify-between gap-3">
                      <h3 className="font-bold text-gray-900">{order.restaurant.name}</h3>
                      <span
                        className={`px-2 py-0.5 text-[10px] font-bold rounded-lg uppercase ${STATUS_CLASS[order.status]}`}
                      >
                        {STATUS_LABEL[order.status]}
                      </span>
                    </div>
                    <p className="text-xs text-gray-400 mt-1">{formatDate(order.createdAt)}</p>
                    <div className="flex items-center gap-1 mt-2">
                      <iconify-icon
                        icon="lucide:star"
                        className="text-amber-500 text-xs"
                      ></iconify-icon>
                      <span className="text-[11px] font-bold text-gray-700">
                        {order.rating ?? order.restaurant.rating ?? "--"}
                      </span>
                    </div>
                  </div>
                </div>
              </section>

              <section className="px-5 mb-8">
                <h2 className="text-sm font-bold text-gray-400 uppercase tracking-widest mb-4">
                  Votre sélection
                </h2>
                <div className="space-y-4">
                  {order.items.map((item) => (
                    <div key={item.id} className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className="w-12 h-12 bg-gray-100 rounded-xl flex items-center justify-center font-bold text-orange-600">
                          {item.quantity}x
                        </div>
                        <div>
                          <h4 className="text-sm font-bold text-gray-900">{item.dish.name}</h4>
                          {item.selectedOptions?.length ? (
                            <p className="text-[11px] text-gray-400">
                              Suppléments : {item.selectedOptions.join(", ")}
                            </p>
                          ) : null}
                          {item.notes ? (
                            <p className="text-[11px] text-gray-400">{item.notes}</p>
                          ) : null}
                        </div>
                      </div>
                      <span className="text-sm font-bold text-gray-900">
                        {formatCFA(item.dish.price * item.quantity)}
                      </span>
                    </div>
                  ))}
                  {order.items.length === 0 ? (
                    <p className="text-xs text-gray-400 font-medium">Aucun article.</p>
                  ) : null}
                </div>
              </section>

              <section className="px-5 mb-8">
                <div className="bg-gray-50 rounded-3xl p-6">
                  <h2 className="text-sm font-bold text-gray-900 mb-4">Résumé du paiement</h2>
                  <div className="space-y-3">
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-500">Sous-total</span>
                      <span className="text-gray-900 font-medium">{formatCFA(subtotal)}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-500">Frais de livraison</span>
                      <span className="text-gray-900 font-medium">{formatCFA(deliveryFee)}</span>
                    </div>
                    <div className="border-t border-dashed border-gray-200 pt-3 flex justify-between items-center">
                      <span className="font-bold text-gray-900">Total payé</span>
                      <span className="text-xl font-black text-orange-600">{formatCFA(total)}</span>
                    </div>
                  </div>
                </div>
              </section>

              <section className="px-5 pb-10 space-y-3">
                <Link
                  id="cta-reorder"
                  href="/cart"
                  className="w-full bg-orange-500 text-white font-bold py-4 rounded-2xl flex items-center justify-center gap-2 shadow-lg shadow-orange-100 active:scale-[0.98] transition-all"
                >
                  <iconify-icon icon="lucide:rotate-ccw" className="text-xl"></iconify-icon>
                  Commander à nouveau
                </Link>
                <Link
                  id="cta-rate-details"
                  href={`/orders/${order.id}/rate`}
                  className="w-full bg-white border border-gray-200 text-gray-700 font-bold py-4 rounded-2xl flex items-center justify-center gap-2 active:bg-gray-50 transition-colors"
                >
                  <iconify-icon
                    icon="lucide:star"
                    className="text-xl text-amber-500"
                  ></iconify-icon>
                  {order.rating ? "Modifier votre avis" : "Noter la commande"}
                </Link>
                <Link
                  id="cta-support"
                  href="/support"
                  className="w-full text-center text-xs font-bold text-gray-400 uppercase tracking-widest pt-2 block"
                >
                  Besoin d&apos;aide ?
                </Link>
              </section>
            </>
          ) : null}
        </main>

        <BottomNav active="orders" />
      </div>
    </>
  );
}
