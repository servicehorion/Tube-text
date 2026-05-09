"use client";

import Link from "next/link";
import type { Restaurant } from "../../types/restaurant";

type Props = {
  restaurant: Restaurant;
  badgeLabel?: string;
  badgeIcon?: string;
};

export default function ExploreTrendingCard({
  restaurant,
  badgeLabel = "Populaire",
  badgeIcon = "lucide:zap",
}: Props) {
  const eta =
    restaurant.deliveryTimeMin && restaurant.deliveryTimeMax
      ? `${restaurant.deliveryTimeMin}-${restaurant.deliveryTimeMax} min`
      : "20-30 min";

  return (
    <Link
      href={`/restaurants/${restaurant.slug}`}
      className="shrink-0 w-64 bg-white rounded-3xl overflow-hidden border border-gray-100 shadow-sm"
    >
      <div className="relative h-36">
        {restaurant.imageUrl ? (
          <img src={restaurant.imageUrl} className="w-full h-full object-cover" alt={restaurant.name} />
        ) : null}
        <div className="absolute bottom-2 left-2 bg-black/60 backdrop-blur-md px-2 py-1 rounded-lg flex items-center gap-1">
          <iconify-icon icon={badgeIcon} className="text-amber-400 text-xs"></iconify-icon>
          <span className="text-white text-[10px] font-bold uppercase">{badgeLabel}</span>
        </div>
      </div>
      <div className="p-3">
        <h4 className="font-bold text-gray-900 text-sm">{restaurant.name}</h4>
        <p className="text-[11px] text-gray-400">
          {restaurant.category ?? "Cuisine"} • {eta}
        </p>
      </div>
    </Link>
  );
}
