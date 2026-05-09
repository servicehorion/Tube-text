"use client";

import Link from "next/link";
import type { Order } from "../../types/order";

const STATUS_LABEL: Record<Order["status"], string> = {
  pending: "En cours",
  confirmed: "En cours",
  preparing: "Préparation",
  on_the_way: "En route",
  delivered: "Livré",
  cancelled: "Annulé",
};

const STATUS_CLASS: Record<Order["status"], string> = {
  pending: "bg-orange-100 text-orange-600",
  confirmed: "bg-orange-100 text-orange-600",
  preparing: "bg-orange-100 text-orange-600",
  on_the_way: "bg-orange-100 text-orange-600",
  delivered: "bg-green-100 text-green-600",
  cancelled: "bg-gray-100 text-gray-500",
};

function formatDate(iso: string) {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  return d.toLocaleString("fr-FR", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function formatCFA(value: number) {
  return `${Math.round(value).toLocaleString("fr-FR")} CFA`;
}

type Props = {
  order: Order;
};

export default function OrderCard({ order }: Props) {
  const itemsSummary = order.items
    .slice(0, 2)
    .map((it) => `${it.quantity}x ${it.dish.name}`)
    .join(", ");

  return (
    <div className="bg-white border border-gray-100 rounded-[2.5rem] p-5 shadow-sm">
      <div className="flex justify-between items-start mb-4">
        <div className="flex gap-4">
          <div className="w-14 h-14 rounded-2xl overflow-hidden bg-gray-100 border border-gray-100">
            {order.restaurant?.imageUrl ? (
              <img
                src={order.restaurant.imageUrl}
                className="w-full h-full object-cover"
                alt={order.restaurant.name}
              />
            ) : null}
          </div>
          <div>
            <h3 className="font-bold text-gray-900">{order.restaurant?.name ?? "Restaurant"}</h3>
            <p className="text-[11px] text-gray-400 font-medium">{formatDate(order.createdAt)}</p>
          </div>
        </div>
        <span
          className={`${STATUS_CLASS[order.status]} px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wide`}
        >
          {STATUS_LABEL[order.status]}
        </span>
      </div>

      <div className="flex items-center justify-between py-4 border-y border-gray-50 mb-4">
        <p className="text-xs text-gray-500 font-medium">{itemsSummary || "Aucun article"}</p>
        <span className="font-black text-gray-900">{formatCFA(order.total)}</span>
      </div>

      <div className={`grid ${order.status === "cancelled" ? "grid-cols-1" : "grid-cols-2"} gap-3`}>
        <Link
          href="/cart"
          className="bg-gray-100 text-gray-700 py-3 rounded-2xl text-xs font-bold text-center active:scale-95 transition-transform"
        >
          {order.status === "cancelled" ? "Commander à nouveau" : "Commander"}
        </Link>
        {order.status !== "cancelled" ? (
          <Link
            href={`/orders/${order.id}/rate`}
            className="bg-orange-500 text-white py-3 rounded-2xl text-xs font-bold text-center active:scale-95 transition-transform"
          >
            Noter le plat
          </Link>
        ) : null}
      </div>

      {order.status !== "cancelled" ? (
        <Link
          href={`/orders/${order.id}`}
          className="block text-center mt-3 text-[11px] font-bold text-orange-400"
        >
          Voir les détails
        </Link>
      ) : null}
    </div>
  );
}
