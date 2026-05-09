"use client";

import Link from "next/link";
import type { Restaurant } from "../../types/restaurant";

type Props = {
  restaurant: Restaurant;
};

export default function FeaturedRestaurantCard({ restaurant }: Props) {
  const eta =
    restaurant.deliveryTimeMin && restaurant.deliveryTimeMax
      ? `${restaurant.deliveryTimeMin}-${restaurant.deliveryTimeMax} min`
      : "20-30 min";

  const fee =
    !restaurant.deliveryFee || restaurant.deliveryFee === 0
      ? "Gratuit"
      : `${Math.round(restaurant.deliveryFee).toLocaleString("fr-FR")} CFA`;

  return (
    <Link
      id="rest-1"
      href={`/restaurants/${restaurant.slug}`}
      className="block shrink-0 w-72 bg-white rounded-3xl overflow-hidden shadow-sm border border-gray-100 hover:shadow-xl hover:scale-[1.02] active:scale-[0.98] transition-all duration-300"
    >
      <div className="relative h-44">
        {restaurant.imageUrl ? (
          <img src={restaurant.imageUrl} alt={restaurant.name} className="w-full h-full object-cover" />
        ) : null}
        <div className="absolute top-4 right-4 bg-white/95 backdrop-blur-sm px-2.5 py-1 rounded-xl flex items-center gap-1 shadow-md">
          <iconify-icon icon="lucide:star" className="text-amber-500 text-xs"></iconify-icon>
          <span className="text-[11px] font-bold">{(restaurant.rating ?? 0).toFixed(1)}</span>
        </div>
      </div>
      <div className="p-4">
        <h4 className="font-bold text-gray-900">{restaurant.name}</h4>
        <div className="flex items-center gap-3 mt-2 text-xs text-gray-400">
          <div className="flex items-center gap-1">
            <iconify-icon icon="lucide:clock" className="text-sm text-orange-400"></iconify-icon>
            <span>{eta}</span>
          </div>
          <div className="w-1 h-1 bg-gray-300 rounded-full"></div>
          <div className="flex items-center gap-1">
            <iconify-icon icon="lucide:bike" className="text-sm text-green-500"></iconify-icon>
            <span className="text-green-600 font-medium">{fee}</span>
          </div>
        </div>
      </div>
    </Link>
  );
}
