"use client";

import { useEffect, useMemo, useState } from "react";
import AppHeader from "../../components/ui/AppHeader";
import BottomNav from "../../components/ui/BottomNav";
import HomeCategoryCard from "../../components/home/HomeCategoryCard";
import ExploreTrendingCard from "../../components/restaurants/ExploreTrendingCard";
import ExploreListCard from "../../components/restaurants/ExploreListCard";
import { fetchCategories, fetchRestaurants } from "../../services/restaurants";
import type { Category, Restaurant } from "../../types/restaurant";
import { useAuth } from "../../hooks/useAuth";

const pageStyles =
  "\n        body {\n            font-family: 'Inter', sans-serif;\n            -webkit-font-smoothing: antialiased;\n            -moz-osx-font-smoothing: grayscale;\n            background-color: #ffffff;\n        }\n        .no-scrollbar::-webkit-scrollbar { display: none; }\n        .no-scrollbar { -ms-overflow-style: none; scrollbar-width: none; }\n        @view-transition { navigation: auto; }\n        ::view-transition-old(main-content) { animation: 0.25s ease-out both fade-out; }\n        ::view-transition-new(main-content) { animation: 0.25s ease-in 0.1s both fade-in; }\n        @keyframes fade-out { from { opacity: 1; } to { opacity: 0; } }\n        @keyframes fade-in { from { opacity: 0; } to { opacity: 1; } }\n        ::view-transition-old(main-header), ::view-transition-new(main-header),\n        ::view-transition-old(bottom-nav), ::view-transition-new(bottom-nav) {\n            animation: none;\n            mix-blend-mode: normal;\n        }\n    ";

function iconForCategory(name: string) {
  const v = name.toLowerCase();
  if (v.includes("pizza")) return "mdi:pizza";
  if (v.includes("burger")) return "mdi:hamburger";
  if (v.includes("healthy")) return "mdi:leaf";
  if (v.includes("sucré") || v.includes("dessert")) return "mdi:cupcake";
  if (v.includes("sushi")) return "mdi:sushi";
  if (v.includes("mex")) return "mdi:taco";
  if (v.includes("drink") || v.includes("boisson")) return "mdi:bottle-soda";
  if (v.includes("pasta")) return "mdi:bowl-mix";
  return "mdi:food";
}

type SortFilter = "all" | "delivery_time" | "rating" | "fee";

export default function Page() {
  const { user } = useAuth();
  const [restaurants, setRestaurants] = useState<Restaurant[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<string | undefined>();
  const [sort, setSort] = useState<SortFilter>("all");
  const [loading, setLoading] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [retrySeed, setRetrySeed] = useState(0);

  useEffect(() => {
    fetchCategories()
      .then((items) => setCategories(items.slice(0, 8)))
      .catch(() => setCategories([]));
  }, [retrySeed]);

  useEffect(() => {
    setLoading(true);
    setLoadError(null);
    fetchRestaurants(undefined, selectedCategory, 0, 8, {
      sort: sort === "all" ? undefined : sort,
    })
      .then(setRestaurants)
      .catch(() => {
        setRestaurants([]);
        setLoadError("Impossible de charger Explore. Vérifie la connexion.");
      })
      .finally(() => setLoading(false));
  }, [selectedCategory, sort, retrySeed]);

  const trending = useMemo(() => restaurants.slice(0, 2), [restaurants]);
  const listing = useMemo(() => restaurants.slice(2), [restaurants]);

  return (
    <>
      <style dangerouslySetInnerHTML={{ __html: pageStyles }} />
      <div id="explore-react-root" className="w-full h-screen flex flex-col overflow-hidden">
        <AppHeader profileImage={user?.avatarUrl} searchPlaceholder="Chercher restaurants, plats..." />

        <main className="flex-1 overflow-y-auto pb-24" style={{ viewTransitionName: "main-content" as never }}>
          {loadError ? (
            <section className="px-5 mt-4">
              <div className="bg-white border border-red-100 rounded-2xl p-4 flex items-center justify-between gap-3">
                <p className="text-xs font-semibold text-red-500">{loadError}</p>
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

          <section className="mt-4">
            <div className="flex items-center justify-between px-5 mb-4">
              <h3 className="text-lg font-extrabold text-gray-900">Tendances actuelles</h3>
              <span className="text-xs font-bold text-orange-500 uppercase tracking-wide cursor-pointer">
                Voir tout
              </span>
            </div>
            <div className="flex overflow-x-auto gap-4 px-5 no-scrollbar pb-2">
              {trending.map((r, idx) => (
                <ExploreTrendingCard
                  key={r.id}
                  restaurant={r}
                  badgeLabel={idx === 0 ? "Populaire" : "Nouveau"}
                  badgeIcon={idx === 0 ? "lucide:zap" : "lucide:flame"}
                />
              ))}
            </div>
          </section>

          <section className="mt-8 px-5">
            <h3 className="text-lg font-extrabold text-gray-900 mb-4">Parcourir par cuisine</h3>
            <div className="grid grid-cols-4 gap-4">
              {categories.map((c, i) => (
                <button key={c.id} onClick={() => setSelectedCategory(c.id)} type="button">
                  <HomeCategoryCard icon={iconForCategory(c.name)} label={c.name} active={selectedCategory === c.id || (!selectedCategory && i === 0)} />
                </button>
              ))}
            </div>
          </section>

          <section className="mt-10 mb-6">
            <div className="flex items-center gap-3 overflow-x-auto px-5 no-scrollbar mb-6">
              <button
                onClick={() => setSort("all")}
                className={`shrink-0 px-4 py-2.5 rounded-2xl text-xs font-bold ${sort === "all" ? "bg-gray-900 text-white shadow-md" : "bg-white text-gray-500 border border-gray-100"}`}
              >
                Tout
              </button>
              <button
                onClick={() => setSort("delivery_time")}
                className={`shrink-0 px-4 py-2.5 rounded-2xl text-xs font-bold ${sort === "delivery_time" ? "bg-gray-900 text-white shadow-md" : "bg-white text-gray-500 border border-gray-100"}`}
              >
                Près de moi
              </button>
              <button
                onClick={() => setSort("rating")}
                className={`shrink-0 px-4 py-2.5 rounded-2xl text-xs font-bold ${sort === "rating" ? "bg-gray-900 text-white shadow-md" : "bg-white text-gray-500 border border-gray-100"}`}
              >
                Les mieux notés
              </button>
              <button
                onClick={() => setSort("fee")}
                className={`shrink-0 px-4 py-2.5 rounded-2xl text-xs font-bold ${sort === "fee" ? "bg-gray-900 text-white shadow-md" : "bg-white text-gray-500 border border-gray-100"}`}
              >
                Prix: Bas
              </button>
            </div>

            <div className="px-5 space-y-5">
              {listing.map((restaurant) => (
                <ExploreListCard key={restaurant.id} restaurant={restaurant} />
              ))}
              {loading ? <p className="text-xs text-gray-400 font-medium py-2">Chargement...</p> : null}
            </div>
          </section>
        </main>

        <BottomNav active="search" />
      </div>
    </>
  );
}
