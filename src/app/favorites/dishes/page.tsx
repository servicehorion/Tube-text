"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import AppHeader from "../../../components/ui/AppHeader";
import BottomNav from "../../../components/ui/BottomNav";
import { useFavorites } from "../../../hooks/useFavorites";
import { cartActions } from "../../../store/cartStore";
import { favoritesActions } from "../../../store/favoritesStore";
import { uiActions } from "../../../store/uiStore";
import type { Dish } from "../../../types/restaurant";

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

function formatCFA(value: number) {
  return `${Math.round(value).toLocaleString("fr-FR")} CFA`;
}

async function addDishToCart(dish: Dish) {
  await cartActions.hydrate();
  await cartActions.addItem(
    {
      dish,
      quantity: 1,
    },
    0
  );
}

export default function Page() {
  const { dishes } = useFavorites();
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
        setError("Impossible de charger vos plats favoris.");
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

  const onAdd = async (dish: Dish) => {
    try {
      await addDishToCart(dish);
      uiActions.showToast("Plat ajouté au panier.", "success");
    } catch {
      uiActions.showToast("Impossible d'ajouter ce plat.", "error");
    }
  };

  return (
    <>
      <style dangerouslySetInnerHTML={{ __html: pageStyles }} />
      <div className="w-full h-screen bg-white flex flex-col">
        <AppHeader showSearch={true} />

        <main
          className="flex-1 overflow-y-auto pb-24"
          style={{ viewTransitionName: "main-content" as never }}
        >
          <div className="px-5 mt-6">
            <div className="flex bg-gray-100 p-1.5 rounded-2xl">
              <Link
                href="/favorites/dishes"
                className="flex-1 py-2.5 text-center text-sm font-bold rounded-xl bg-white text-orange-500 shadow-sm"
              >
                Plats
              </Link>
              <Link
                href="/favorites"
                className="flex-1 py-2.5 text-center text-sm font-semibold text-gray-500 hover:text-gray-700 transition-colors"
              >
                Restaurants
              </Link>
            </div>
          </div>

          <div className="px-5 mt-8 mb-6 flex items-center justify-between">
            <h1 className="text-2xl font-black text-gray-900">Mes Plats Favoris</h1>
            <span className="text-xs font-bold text-gray-400 bg-gray-100 px-3 py-1 rounded-full">
              {dishes.length} plats
            </span>
          </div>

          <div className="px-5">
            {error ? (
              <div className="bg-white border border-red-100 rounded-2xl p-4 flex items-center justify-between gap-3 mb-4">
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

            {!loading && !error && dishes.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-20 px-10 text-center">
                <div className="w-48 h-48 bg-gray-50 rounded-full flex items-center justify-center mb-6">
                  <iconify-icon icon="lucide:heart" className="text-6xl text-gray-200"></iconify-icon>
                </div>
                <h3 className="text-lg font-bold text-gray-900">Aucun plat favori</h3>
                <p className="text-sm text-gray-400 mt-2">
                  Explorez nos restaurants pour trouver vos coups de cœur !
                </p>
                <Link
                  href="/explore"
                  className="mt-8 bg-orange-500 text-white px-8 py-3 rounded-2xl font-bold shadow-lg shadow-orange-100"
                >
                  Explorer
                </Link>
              </div>
            ) : null}

            <div className="grid grid-cols-2 gap-4">
              {dishes.map((dish) => (
                <div
                  key={dish.id}
                  className="bg-white rounded-[2rem] p-3 shadow-sm border border-gray-100 relative group"
                >
                  <div className="relative h-32 w-full rounded-2xl overflow-hidden mb-3 bg-gray-100">
                    {dish.imageUrl ? (
                      <img
                        src={dish.imageUrl}
                        alt={dish.name}
                        className="w-full h-full object-cover"
                      />
                    ) : null}
                    <span className="absolute top-2 left-2 bg-[#fde68a] text-orange-700 px-2 py-1 rounded-lg text-[10px] font-extrabold shadow-sm">
                      {formatCFA(dish.price)}
                    </span>
                    <button
                      type="button"
                      className="absolute top-2 right-2 bg-white/90 backdrop-blur-sm w-8 h-8 rounded-full flex items-center justify-center text-orange-500 shadow-sm"
                    >
                      <iconify-icon icon="lucide:heart" className="fill-orange-500"></iconify-icon>
                    </button>
                  </div>
                  <h5 className="font-bold text-sm text-gray-900 truncate">{dish.name}</h5>
                  <p className="text-[11px] text-gray-400 truncate">{dish.description ?? "Plat favori"}</p>
                  <div className="mt-2 flex items-center justify-between">
                    <div className="flex items-center gap-1">
                      <iconify-icon icon="lucide:star" className="text-amber-500 text-[10px]"></iconify-icon>
                      <span className="text-[10px] font-bold text-gray-600">4.8</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => void onAdd(dish)}
                      className="bg-orange-500 text-white w-8 h-8 rounded-full flex items-center justify-center shadow-md shadow-orange-100 active:scale-95 transition-transform"
                    >
                      <iconify-icon icon="lucide:plus" className="text-lg"></iconify-icon>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </main>

        <BottomNav active="profile" />
      </div>
    </>
  );
}
