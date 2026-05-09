"use client";

import { Icon } from "@iconify/react";
import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { fetchRestaurants } from "../../services/restaurants";
import type { Restaurant } from "../../types/restaurant";

export default function RestaurantsPage() {
  const [restaurants, setRestaurants] = useState<Restaurant[]>([]);
  const [page, setPage] = useState(0);
  const [loading, setLoading] = useState(false);
  const [hasMore, setHasMore] = useState(true);
  const mainRef = useRef<HTMLDivElement | null>(null);
  const pageSize = 8;

  const loadPage = useCallback(
    async (nextPage: number) => {
      if (loading || !hasMore) return;

      setLoading(true);
      try {
        const data = await fetchRestaurants(undefined, undefined, nextPage, pageSize);
        setRestaurants((prev) => (nextPage === 0 ? data : [...prev, ...data]));
        setHasMore(data.length === pageSize);
        setPage(nextPage);
      } finally {
        setLoading(false);
      }
    },
    [hasMore, loading]
  );

  useEffect(() => {
    void loadPage(0);
  }, [loadPage]);

  useEffect(() => {
    const el = mainRef.current;
    if (!el) return;

    const onScroll = () => {
      if (loading || !hasMore) return;
      const nearBottom = el.scrollTop + el.clientHeight >= el.scrollHeight - 120;
      if (nearBottom) {
        void loadPage(page + 1);
      }
    };

    el.addEventListener("scroll", onScroll);
    return () => el.removeEventListener("scroll", onScroll);
  }, [page, loading, hasMore, loadPage]);

  return (
    <div className="w-full min-h-screen bg-white flex flex-col">
      <header className="shrink-0 pt-14 px-5 pb-4 bg-white sticky top-0 z-30 border-b border-gray-100">
        <div className="flex items-center gap-4 w-full">
          <Link
            href="/"
            className="w-10 h-10 rounded-full bg-gray-50 flex items-center justify-center text-gray-900 border border-gray-100"
          >
            <Icon icon="lucide:chevron-left" className="text-xl" />
          </Link>
          <h1 className="text-xl font-bold text-gray-900">Restaurants</h1>
          <Link
            href="/cart"
            className="ml-auto w-10 h-10 rounded-full bg-gray-50 flex items-center justify-center text-gray-700 border border-gray-100"
          >
            <Icon icon="lucide:shopping-cart" className="text-xl" />
          </Link>
        </div>
      </header>

      <main ref={mainRef} className="flex-1 overflow-y-auto px-5 py-6 space-y-4">
        {restaurants.map((restaurant) => (
          <Link
            key={restaurant.id}
            href={`/restaurants/${restaurant.slug}`}
            className="flex items-center gap-4 bg-white rounded-3xl border border-gray-100 p-3 shadow-sm"
          >
            <div className="w-24 h-24 rounded-2xl overflow-hidden shrink-0 bg-gray-100">
              {restaurant.imageUrl ? (
                <Image
                  src={restaurant.imageUrl}
                  alt={restaurant.name}
                  width={96}
                  height={96}
                  className="w-full h-full object-cover"
                />
              ) : null}
            </div>
            <div className="flex-1">
              <h4 className="text-sm font-bold text-gray-900">{restaurant.name}</h4>
              <p className="text-[11px] text-gray-400">{restaurant.description ?? ""}</p>
              <div className="flex items-center gap-2 mt-2 text-[11px] text-gray-400">
                <Icon icon="lucide:clock" />
                <span>
                  {restaurant.deliveryTimeMin}-{restaurant.deliveryTimeMax} min
                </span>
                <span className="w-1 h-1 bg-gray-300 rounded-full"></span>
                <span>
                  {!restaurant.deliveryFee
                    ? "Gratuit"
                    : `${Math.round(restaurant.deliveryFee).toLocaleString("fr-FR")} CFA`}
                </span>
              </div>
            </div>
          </Link>
        ))}
        {loading ? (
          <div className="text-center text-xs text-gray-400 py-4">Chargement...</div>
        ) : null}
        {!hasMore && restaurants.length > 0 ? (
          <div className="text-center text-xs text-gray-400 py-4">Fin des resultats</div>
        ) : null}
      </main>
    </div>
  );
}
