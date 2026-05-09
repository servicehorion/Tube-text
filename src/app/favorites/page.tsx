"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import AppHeader from "../../components/ui/AppHeader";
import BottomNav from "../../components/ui/BottomNav";
import { useFavorites } from "../../hooks/useFavorites";
import { favoritesActions } from "../../store/favoritesStore";

const pageStyles = `
        body {
            font-family: 'Inter', sans-serif;
            -webkit-font-smoothing: antialiased;
            -moz-osx-font-smoothing: grayscale;
        }
        .no-scrollbar::-webkit-scrollbar {
            display: none;
        }
        .no-scrollbar {
            -ms-overflow-style: none;
            scrollbar-width: none;
        }
        @view-transition { navigation: auto; }
        ::view-transition-old(main-content) {
            animation: 0.25s ease-out both fade-out;
        }
        ::view-transition-new(main-content) {
            animation: 0.25s ease-in 0.1s both fade-in;
        }
        @keyframes fade-out { from { opacity: 1; } to { opacity: 0; } }
        @keyframes fade-in { from { opacity: 0; } to { opacity: 1; } }
        ::view-transition-old(main-header), ::view-transition-new(main-header),
        ::view-transition-old(bottom-nav), ::view-transition-new(bottom-nav) {
            animation: none;
            mix-blend-mode: normal;
        }
    `;

function formatDistance(index: number) {
  const km = (0.8 + index * 0.6).toFixed(1);
  return `${km} km`;
}

export default function Page() {
  const { restaurants } = useFavorites();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [retrySeed, setRetrySeed] = useState(0);

  useEffect(() => {
    let mounted = true;
    const load = async () => {
      try {
        setLoading(true);
        await favoritesActions.hydrate();
        if (!mounted) return;
        setError(null);
      } catch {
        if (!mounted) return;
        setError("Impossible de charger vos favoris.");
      } finally {
        if (!mounted) return;
        setLoading(false);
      }
    };
    void load();
    return () => {
      mounted = false;
    };
  }, [retrySeed]);

  return (
    <>
      <style dangerouslySetInnerHTML={{ __html: pageStyles }} />
      <div className="w-full h-screen bg-white flex flex-col">
        <AppHeader showSearch={true} />

        <main
          className="flex-1 overflow-y-auto px-5 pb-24"
          style={{ viewTransitionName: "main-content" as never }}
        >
          <div className="mt-4 flex flex-col gap-6">
            <h1 className="text-2xl font-extrabold text-gray-900">Mes Favoris</h1>
            <div className="flex p-1 bg-gray-100 rounded-2xl">
              <Link
                id="tab-restaurants"
                href="/favorites"
                className="flex-1 py-3 text-center rounded-xl font-bold text-sm bg-white text-orange-500 shadow-sm transition-all"
              >
                Restaurants
              </Link>
              <Link
                id="tab-dishes"
                href="/favorites/dishes"
                className="flex-1 py-3 text-center rounded-xl font-bold text-sm text-gray-400 hover:text-gray-600 transition-all"
              >
                Plats
              </Link>
            </div>
          </div>

          <div className="mt-8 space-y-6">
            {error ? (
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

            {loading ? (
              <div className="text-xs text-gray-400 font-medium py-8 text-center">Chargement...</div>
            ) : null}

            {!loading && !error && restaurants.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-20 text-center">
                <div className="w-24 h-24 bg-gray-50 rounded-full flex items-center justify-center mb-6">
                  <iconify-icon icon="lucide:heart" className="text-4xl text-gray-300"></iconify-icon>
                </div>
                <h3 className="text-lg font-bold text-gray-900">Aucun favori pour le moment</h3>
                <p className="text-sm text-gray-400 mt-2 px-10">
                  Commencez à explorer les meilleurs restaurants près de chez vous.
                </p>
                <Link
                  href="/explore"
                  className="mt-8 bg-orange-500 text-white px-8 py-4 rounded-2xl font-bold shadow-lg shadow-orange-100"
                >
                  Explorer les restaurants
                </Link>
              </div>
            ) : null}

            {restaurants.map((restaurant, index) => (
              <div
                key={restaurant.id}
                className="bg-white rounded-3xl overflow-hidden border border-gray-100 shadow-sm"
              >
                <div className="relative h-44 w-full bg-gray-100">
                  {restaurant.imageUrl ? (
                    <img
                      src={restaurant.imageUrl}
                      alt={restaurant.name}
                      className="w-full h-full object-cover"
                    />
                  ) : null}
                  <div className="absolute top-4 right-4 w-10 h-10 bg-white/90 backdrop-blur-sm rounded-full flex items-center justify-center shadow-md">
                    <iconify-icon
                      icon="lucide:heart"
                      className="text-orange-500 text-xl fill-orange-500"
                    ></iconify-icon>
                  </div>
                  <div className="absolute bottom-4 left-4 bg-white/90 backdrop-blur-sm px-2.5 py-1 rounded-xl flex items-center gap-1 shadow-sm">
                    <iconify-icon icon="lucide:star" className="text-amber-500 text-xs"></iconify-icon>
                    <span className="text-[11px] font-bold">
                      {(restaurant.rating ?? 0).toFixed(1)}
                    </span>
                  </div>
                </div>
                <div className="p-5">
                  <div className="flex justify-between items-start">
                    <div>
                      <h3 className="font-bold text-lg text-gray-900">{restaurant.name}</h3>
                      <div className="flex items-center gap-2 mt-1 text-xs text-gray-400">
                        <span>{restaurant.category ?? "Restaurant"}</span>
                        <span className="w-1 h-1 bg-gray-300 rounded-full"></span>
                        <span>{formatDistance(index)}</span>
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center justify-between mt-6 pt-4 border-t border-gray-50">
                    <div className="flex items-center gap-3">
                      <div className="flex items-center gap-1 text-xs text-gray-500 font-medium">
                        <iconify-icon icon="lucide:clock" className="text-orange-500"></iconify-icon>
                        <span>
                          {restaurant.deliveryTimeMin && restaurant.deliveryTimeMax
                            ? `${restaurant.deliveryTimeMin}-${restaurant.deliveryTimeMax} min`
                            : "20-30 min"}
                        </span>
                      </div>
                      <div className="flex items-center gap-1 text-xs text-green-600 font-medium">
                        <iconify-icon icon="lucide:bike"></iconify-icon>
                        <span>
                          {(restaurant.deliveryFee ?? 0) <= 0
                            ? "Livraison gratuite"
                            : `${restaurant.deliveryFee} CFA`}
                        </span>
                      </div>
                    </div>
                    <Link
                      href={restaurant.slug ? `/restaurants/${restaurant.slug}` : "/restaurants"}
                      className="bg-orange-500 hover:bg-orange-600 text-white px-4 py-2 rounded-xl text-xs font-bold transition-colors"
                    >
                      Commander
                    </Link>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </main>

        <BottomNav active="profile" />
      </div>
    </>
  );
}
