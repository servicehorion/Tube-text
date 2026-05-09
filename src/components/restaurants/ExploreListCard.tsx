"use client";

import Link from "next/link";
import type { Restaurant } from "../../types/restaurant";

type Props = {
  restaurant: Restaurant;
};

function formatFee(value?: number) {
  if (!value || value === 0) return "Livraison Gratuite";
  return `${Math.round(value).toLocaleString("fr-FR")} CFA`;
}

export default function ExploreListCard({ restaurant }: Props) {
  const eta =
    restaurant.deliveryTimeMin && restaurant.deliveryTimeMax
      ? `${restaurant.deliveryTimeMin}-${restaurant.deliveryTimeMax} min`
      : "20-30 min";

  return (
    <Link
      href={`/restaurants/${restaurant.slug}`}
      className="flex gap-4 bg-white rounded-3xl p-3 border border-gray-100 shadow-sm"
    >
      <div className="w-24 h-24 rounded-2xl overflow-hidden shrink-0">
        {restaurant.imageUrl ? (
          <img src={restaurant.imageUrl} className="w-full h-full object-cover" alt={restaurant.name} />
        ) : null}
      </div>
      <div className="flex flex-col justify-between flex-1 py-1">
        <div>
          <div className="flex items-center justify-between">
            <h5 className="font-bold text-gray-900">{restaurant.name}</h5>
            <div className="flex items-center gap-1 bg-amber-50 px-1.5 py-0.5 rounded-lg">
              <iconify-icon icon="lucide:star" className="text-amber-500 text-[10px]"></iconify-icon>
              <span className="text-[10px] font-black text-amber-700">{(restaurant.rating ?? 0).toFixed(1)}</span>
            </div>
          </div>
          <p className="text-[11px] text-gray-400 mt-0.5">
            {restaurant.description ?? restaurant.category ?? "Restaurant"}
          </p>
        </div>
        <div className="flex items-center gap-4 text-[11px] font-bold text-gray-500">
          <div className="flex items-center gap-1">
            <iconify-icon icon="lucide:clock" className="text-xs"></iconify-icon>
            <span>{eta}</span>
          </div>
          <div className="flex items-center gap-1 text-green-600">
            <iconify-icon icon="lucide:bike" className="text-xs"></iconify-icon>
            <span>{formatFee(restaurant.deliveryFee)}</span>
          </div>
        </div>
      </div>
    </Link>
  );
}
