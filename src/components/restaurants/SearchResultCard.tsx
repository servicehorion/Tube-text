"use client";

import Link from "next/link";
import type { Restaurant } from "../../types/restaurant";

type Props = {
  restaurant: Restaurant;
};

function formatFee(value?: number) {
  if (!value || value === 0) return "Livraison gratuite";
  return `${Math.round(value).toLocaleString("fr-FR")} CFA`;
}

export default function SearchResultCard({ restaurant }: Props) {
  const eta =
    restaurant.deliveryTimeMin && restaurant.deliveryTimeMax
      ? `${restaurant.deliveryTimeMin}-${restaurant.deliveryTimeMax} min`
      : "20-30 min";

  return (
    <Link
      href={`/restaurants/${restaurant.slug}`}
      className="block bg-white rounded-[2.5rem] overflow-hidden shadow-sm border border-gray-100 transition-transform active:scale-[0.98]"
    >
      <div className="relative h-48 w-full">
        {restaurant.imageUrl ? (
          <img src={restaurant.imageUrl} alt={restaurant.name} className="w-full h-full object-cover" />
        ) : null}
        <div className="absolute top-4 right-4 bg-white/95 backdrop-blur-md px-3 py-1.5 rounded-2xl flex items-center gap-1 shadow-md">
          <iconify-icon icon="lucide:star" className="text-amber-500 text-sm"></iconify-icon>
          <span className="text-xs font-black">{(restaurant.rating ?? 0).toFixed(1)}</span>
        </div>
        <div className="absolute bottom-4 left-4">
          <span className="bg-green-500 text-white px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest shadow-lg shadow-green-100/50">
            {restaurant.category ?? "Populaire"}
          </span>
        </div>
      </div>
      <div className="p-5">
        <div className="flex justify-between items-start">
          <div>
            <h4 className="text-lg font-black text-gray-900">{restaurant.name}</h4>
            <p className="text-xs text-gray-400 mt-1 font-medium">
              {restaurant.description ?? restaurant.category ?? "Restaurant"}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-4 mt-4 pt-4 border-t border-gray-50">
          <div className="flex items-center gap-1.5 text-xs font-bold text-gray-700">
            <iconify-icon icon="lucide:clock" className="text-gray-400 text-base"></iconify-icon>
            <span>{eta}</span>
          </div>
          <div className="w-1 h-1 bg-gray-200 rounded-full"></div>
          <div className="flex items-center gap-1.5 text-xs font-bold text-gray-700">
            <iconify-icon icon="lucide:bike" className="text-green-500 text-base"></iconify-icon>
            <span className="text-gray-600">{formatFee(restaurant.deliveryFee)}</span>
          </div>
        </div>
      </div>
    </Link>
  );
}
