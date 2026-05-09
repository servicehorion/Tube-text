"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import BottomNav from "../components/ui/BottomNav";
import HomeCategoryCard from "../components/home/HomeCategoryCard";
import FeaturedRestaurantCard from "../components/home/FeaturedRestaurantCard";
import HomeHeader from "../components/home/HomeHeader";
import PopularDishCard from "../components/home/PopularDishCard";
import { fetchCategories, fetchRestaurantMenu, fetchRestaurants } from "../services/restaurants";
import type { Category, Dish, Restaurant } from "../types/restaurant";

// Page-specific styles (from Superdesign export)
const pageStyles =
  "\n        body {\n            font-family: 'Inter', sans-serif;\n            -webkit-font-smoothing: antialiased;\n            -moz-osx-font-smoothing: grayscale;\n            background-color: #ffffff;\n        }\n        .no-scrollbar::-webkit-scrollbar {\n            display: none;\n        }\n        .no-scrollbar {\n            -ms-overflow-style: none;\n            scrollbar-width: none;\n        }\n        @view-transition {\n            navigation: auto;\n        }\n        ::view-transition-old(main-content) {\n            animation: 0.3s ease-out both fade-out, 0.3s ease-out both slide-to-left;\n        }\n        ::view-transition-new(main-content) {\n            animation: 0.3s ease-in 0.1s both fade-in, 0.3s ease-in 0.1s both slide-from-right;\n        }\n        @keyframes fade-out { from { opacity: 1; } to { opacity: 0; } }\n        @keyframes fade-in { from { opacity: 0; } to { opacity: 1; } }\n        @keyframes slide-to-left { to { transform: translateX(-20px); } }\n        @keyframes slide-from-right { from { transform: translateX(20px); } }\n\n        @keyframes fadeInUp {\n            from {\n                opacity: 0;\n                transform: translateY(15px);\n            }\n            to {\n                opacity: 1;\n                transform: translateY(0);\n            }\n        }\n\n        .reveal-item {\n            opacity: 0;\n            animation: fadeInUp 0.6s cubic-bezier(0.2, 0.8, 0.2, 1) forwards;\n        }\n    ";

function normalizeCategoryIcon(name: string) {
  const lower = name.toLowerCase();
  if (lower.includes("pizza")) return "mdi:pizza";
  if (lower.includes("burger")) return "mdi:hamburger";
  if (lower.includes("sushi")) return "mdi:sushi";
  if (lower.includes("dessert") || lower.includes("gateau")) return "mdi:cupcake";
  if (lower.includes("boisson") || lower.includes("drink")) return "mdi:bottle-soda";
  return "mdi:food";
}

export default function Page() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [restaurants, setRestaurants] = useState<Restaurant[]>([]);
  const [dishes, setDishes] = useState<Dish[]>([]);
  const [loading, setLoading] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [retrySeed, setRetrySeed] = useState(0);

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      setLoadError(null);
      try {
        const [catData, restData] = await Promise.all([fetchCategories(), fetchRestaurants()]);

        if (catData.length > 0) {
          setCategories(
            catData.slice(0, 5).map((c) => ({
              id: c.id,
              name: c.name,
              icon: normalizeCategoryIcon(c.name),
            }))
          );
        } else {
          const derivedCategories = Array.from(
            new Map(
              restData
                .filter((restaurant) => restaurant.category)
                .map((restaurant) => [
                  String(restaurant.category).toLowerCase(),
                  {
                    id: String(restaurant.category).toLowerCase(),
                    name: String(restaurant.category),
                    icon: normalizeCategoryIcon(String(restaurant.category)),
                  },
                ])
            ).values()
          ).slice(0, 5);
          setCategories(derivedCategories);
        }

        setRestaurants(restData);

        if (restData[0]?.slug) {
          const menu = await fetchRestaurantMenu(restData[0].slug);
          setDishes(menu.flatMap((section) => section.items).slice(0, 2));
        }
      } catch {
        setLoadError("Connexion indisponible. Affichage en mode hors ligne.");
      } finally {
        setLoading(false);
      }
    };

    void load();
  }, [retrySeed]);

  const featured = restaurants[0];
  const promoHref = featured ? `/restaurants/${featured.slug}` : "/restaurants";
  const promoTitle = featured ? `Offre speciale ${featured.name}` : "Decouvrez les restaurants Miam-Yum";

  return (
    <>
      <style dangerouslySetInnerHTML={{ __html: pageStyles }} />
      <div id="home-react-root" className="w-full min-h-screen bg-white flex flex-col">
        <HomeHeader />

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

          <section className="px-5 mt-6 reveal-item" style={{ animationDelay: "400ms" }}>
            <div className="relative bg-gradient-to-br from-[#fde68a] via-[#f59e0b] to-[#f97316] rounded-[2.5rem] p-6 overflow-hidden h-44 flex flex-col justify-center shadow-lg shadow-orange-100/50 hover:shadow-orange-200/60 hover:-translate-y-1 transition-all duration-500">
              <div className="relative z-10 w-3/5">
                <h2 className="text-2xl font-black text-white leading-tight mb-2 italic">{promoTitle}</h2>
                <Link
                  id="cta-promo-order"
                  href={promoHref}
                  className="inline-block bg-white text-orange-600 px-6 py-2.5 rounded-full text-xs font-bold uppercase tracking-wide shadow-md hover:bg-orange-50 active:scale-95 transition-all"
                >
                  Commander
                </Link>
              </div>
              <div className="absolute -right-10 -bottom-10 w-48 h-48 bg-white/20 rounded-full blur-2xl"></div>
              <iconify-icon icon="lucide:utensils" className="absolute right-4 bottom-4 text-7xl text-white/30"></iconify-icon>
            </div>
          </section>

          <section className="mt-10 reveal-item" style={{ animationDelay: "500ms" }}>
            <div className="flex items-center justify-between px-5 mb-4">
              <h3 className="text-lg font-bold text-gray-900">Catégories</h3>
            </div>
            <div className="flex overflow-x-auto gap-5 px-5 no-scrollbar">
              {categories.length > 0 ? categories.map((category, index) => (
                <HomeCategoryCard
                  key={category.id}
                  icon={category.icon ?? "mdi:food"}
                  label={category.name}
                  active={index === 0}
                />
              )) : (
                <div className="w-full rounded-3xl border border-dashed border-gray-200 px-5 py-6 text-sm font-medium text-gray-400">
                  Aucune categorie disponible.
                </div>
              )}
            </div>
          </section>

          <section className="mt-10">
            <div className="flex items-center justify-between px-5 mb-5 reveal-item" style={{ animationDelay: "600ms" }}>
              <h3 className="text-lg font-bold text-gray-900">Restaurants Vedettes</h3>
              <Link
                id="view-all-restaurants"
                href="/restaurants"
                className="text-xs font-bold text-orange-500 uppercase tracking-wide hover:underline transition-all"
              >
                Tout voir
              </Link>
            </div>

            <div className="flex overflow-x-auto gap-5 px-5 no-scrollbar pb-6 reveal-item" style={{ animationDelay: "700ms" }}>
              {featured ? (
                <FeaturedRestaurantCard restaurant={featured} />
              ) : (
                <div className="w-full rounded-[2.5rem] border border-dashed border-gray-200 px-6 py-10 text-sm font-medium text-gray-400">
                  Aucun restaurant mis en avant pour le moment.
                </div>
              )}
            </div>
          </section>

          <section className="mt-10 px-5 mb-10">
            <div className="flex items-center justify-between mb-5 reveal-item" style={{ animationDelay: "800ms" }}>
              <h3 className="text-lg font-bold text-gray-900">Plats Populaires</h3>
            </div>
            <div className="grid grid-cols-2 gap-4 reveal-item" style={{ animationDelay: "850ms" }}>
              {dishes.length > 0 ? dishes.map((dish) => (
                <PopularDishCard
                  key={dish.id}
                  dish={dish}
                  href={
                    featured?.slug
                      ? `/restaurants/${featured.slug}/dish/${dish.id}`
                      : "/restaurants"
                  }
                  addHref="/cart"
                />
              )) : (
                <div className="col-span-2 rounded-[2rem] border border-dashed border-gray-200 px-5 py-8 text-sm font-medium text-gray-400">
                  Aucun plat populaire disponible.
                </div>
              )}
            </div>
            {loading ? (
              <p className="text-xs text-gray-400 font-medium mt-4">Chargement des donnees...</p>
            ) : null}
          </section>
        </main>

        <BottomNav active="home" />
      </div>
    </>
  );
}
