"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useMemo, useState, useSyncExternalStore } from "react";
import { fetchRestaurantBySlug, fetchRestaurantMenu } from "../../../../services/restaurants";
import { cartActions, cartStore } from "../../../../store/cartStore";
import type { MenuSection, Restaurant } from "../../../../types/restaurant";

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
        html {
            background-color: #ffffff;
        }
        @view-transition {
            navigation: auto;
        }
        ::view-transition {
            background-color: #ffffff;
        }
        ::view-transition-old(main-nav),
        ::view-transition-new(main-nav) {
            animation: none;
            mix-blend-mode: normal;
        }
        ::view-transition-old(main-content) {
            animation: 0.25s ease-out both fade-out;
        }
        ::view-transition-new(main-content) {
            animation: 0.25s ease-in 0.1s both fade-in;
        }
        @keyframes fade-out {
            from { opacity: 1; }
            to { opacity: 0; }
        }
        @keyframes fade-in {
            from { opacity: 0; }
            to { opacity: 1; }
        }
        ::view-transition-old(root),
        ::view-transition-new(root) {
            animation: none;
            mix-blend-mode: normal;
        }
    `;

function getSlug(value: string | string[] | undefined) {
  if (typeof value === "string") return value;
  if (Array.isArray(value)) return value[0] ?? "";
  return "";
}

function formatCfa(value: number) {
  return `${Math.round(value).toLocaleString("fr-FR")} CFA`;
}

export default function MenuPage() {
  const params = useParams<{ slug: string }>();
  const slug = getSlug(params?.slug);

  const [restaurant, setRestaurant] = useState<Restaurant | null>(null);
  const [menu, setMenu] = useState<MenuSection[]>([]);
  const [activeSection, setActiveSection] = useState<string>("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const { cart } = useSyncExternalStore(cartStore.subscribe, cartStore.getState, cartStore.getState);
  const cartCount = useMemo(
    () => cart?.items.reduce((sum, item) => sum + item.quantity, 0) ?? 0,
    [cart]
  );

  useEffect(() => {
    void cartActions.hydrate();
  }, []);

  useEffect(() => {
    if (!slug) return;
    let mounted = true;

    const run = async () => {
      setLoading(true);
      try {
        const [restaurantData, menuData] = await Promise.all([
          fetchRestaurantBySlug(slug),
          fetchRestaurantMenu(slug),
        ]);
        if (!mounted) return;
        setRestaurant(restaurantData);
        setMenu(menuData);
        setActiveSection(menuData[0]?.id ?? "");
        setError(null);
      } catch {
        if (!mounted) return;
        setError("Menu indisponible.");
      } finally {
        if (mounted) setLoading(false);
      }
    };

    void run();
    return () => {
      mounted = false;
    };
  }, [slug]);

  const displayedSections = useMemo(() => {
    if (!activeSection) return menu;
    const selected = menu.find((section) => section.id === activeSection);
    return selected ? [selected] : menu;
  }, [activeSection, menu]);

  const heroImage = restaurant?.imageUrl || "/assets/external/IMG-20260211-WA0003-40034dd62e.jpg";

  return (
    <>
      <style dangerouslySetInnerHTML={{ __html: pageStyles }} />
      <div className="w-full h-screen bg-white flex flex-col">
        <main className="flex-1 overflow-y-auto pb-32" style={{ viewTransitionName: "main-content" as never }}>
          <div className="relative">
            <div className="h-64 w-full relative">
              <img src={heroImage} alt={restaurant?.name || "Restaurant"} className="w-full h-full object-cover" />
              <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent"></div>
            </div>

            <div className="absolute top-14 px-5 w-full flex items-center justify-between">
              <Link
                href={`/restaurants/${slug}`}
                className="w-10 h-10 bg-white rounded-full flex items-center justify-center shadow-lg text-gray-900"
              >
                <iconify-icon icon="lucide:chevron-left" className="text-2xl"></iconify-icon>
              </Link>
              <div className="flex gap-3">
                <button
                  type="button"
                  className="w-10 h-10 bg-white rounded-full flex items-center justify-center shadow-lg text-gray-900"
                >
                  <iconify-icon icon="lucide:search" className="text-xl"></iconify-icon>
                </button>
                <button
                  type="button"
                  className="w-10 h-10 bg-white rounded-full flex items-center justify-center shadow-lg text-gray-900"
                >
                  <iconify-icon icon="lucide:share-2" className="text-xl"></iconify-icon>
                </button>
              </div>
            </div>

            <div className="absolute -bottom-10 left-0 right-0 px-5">
              <div className="bg-white rounded-[2.5rem] p-6 shadow-xl border border-gray-50">
                <div className="flex justify-between items-start">
                  <div>
                    <h1 className="text-2xl font-black text-gray-900">{restaurant?.name || "Restaurant"}</h1>
                    <div className="flex items-center gap-4 mt-2">
                      <div className="flex items-center gap-1 bg-amber-50 px-2 py-1 rounded-lg">
                        <iconify-icon icon="lucide:star" className="text-amber-500"></iconify-icon>
                        <span className="text-xs font-bold text-amber-700">
                          {(restaurant?.rating ?? 0).toFixed(1)}
                        </span>
                      </div>
                      <span className="text-gray-300">|</span>
                      <span className="text-xs font-semibold text-gray-500">
                        {restaurant?.category || "Cuisine"}
                      </span>
                    </div>
                  </div>
                  <div className="w-12 h-12 bg-orange-100 rounded-2xl flex items-center justify-center">
                    <iconify-icon icon="lucide:info" className="text-orange-600 text-2xl"></iconify-icon>
                  </div>
                </div>
                <div className="flex items-center gap-6 mt-4 pt-4 border-t border-gray-50">
                  <div className="flex items-center gap-2">
                    <iconify-icon icon="lucide:clock" className="text-orange-500"></iconify-icon>
                    <span className="text-xs font-bold text-gray-700">
                      {restaurant?.deliveryTimeMin ?? 20}-{restaurant?.deliveryTimeMax ?? 30} min
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <iconify-icon icon="lucide:bike" className="text-green-500"></iconify-icon>
                    <span className="text-xs font-bold text-green-600">
                      {(restaurant?.deliveryFee ?? 0) <= 0
                        ? "Gratuit"
                        : formatCfa(restaurant?.deliveryFee ?? 0)}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <section className="mt-20 px-5">
            <div className="flex overflow-x-auto gap-3 pb-2 no-scrollbar">
              {menu.map((section) => (
                <button
                  key={section.id}
                  type="button"
                  onClick={() => setActiveSection(section.id)}
                  className={`px-5 py-2 rounded-full text-xs font-bold whitespace-nowrap ${
                    activeSection === section.id
                      ? "bg-orange-500 text-white shadow-md shadow-orange-100"
                      : "bg-gray-100 text-gray-500"
                  }`}
                >
                  {section.title}
                </button>
              ))}
            </div>
          </section>

          <section className="mt-8 px-5">
            {loading ? <p className="text-xs text-gray-400">Chargement du menu...</p> : null}
            {error ? <p className="text-xs text-red-500">{error}</p> : null}
            {!loading && !error && menu.length === 0 ? (
              <p className="text-xs text-gray-400">Aucun plat disponible.</p>
            ) : null}

            {displayedSections.map((section) => (
              <div key={section.id} className="mb-10">
                <h3 className="text-xl font-extrabold text-gray-900 mb-6 mt-2">{section.title}</h3>
                {section.items.map((dish) => (
                  <Link
                    key={dish.id}
                    href={`/restaurants/${slug}/dish/${dish.id}`}
                    className="flex items-center gap-4 bg-white p-4 rounded-[2rem] border border-gray-50 shadow-sm mb-4"
                  >
                    <div className="shrink-0 w-20 h-20 rounded-2xl bg-gray-100 overflow-hidden">
                      {dish.imageUrl ? (
                        <img src={dish.imageUrl} alt={dish.name} className="w-full h-full object-cover" />
                      ) : null}
                    </div>
                    <div className="flex-1 min-w-0">
                      <h4 className="font-bold text-gray-900 truncate">{dish.name}</h4>
                      <p className="text-[11px] text-gray-400 mt-1 line-clamp-2">
                        {dish.description || "Plat du menu"}
                      </p>
                    </div>
                    <div className="shrink-0 flex flex-col items-end gap-2">
                      <span className="font-black text-orange-600">{formatCfa(dish.price)}</span>
                      <span className="w-8 h-8 bg-orange-500 text-white rounded-full flex items-center justify-center shadow-lg shadow-orange-100">
                        <iconify-icon icon="lucide:plus" className="text-xl"></iconify-icon>
                      </span>
                    </div>
                  </Link>
                ))}
              </div>
            ))}
          </section>
        </main>

        {cartCount > 0 ? (
          <div className="fixed bottom-28 left-5 right-5 z-40">
            <Link
              href="/cart"
              className="flex items-center justify-between bg-orange-600 p-4 rounded-2xl shadow-xl shadow-orange-200"
            >
              <div className="flex items-center gap-3">
                <div className="bg-white/20 px-2 py-1 rounded-lg">
                  <span className="text-xs font-black text-white">{cartCount}</span>
                </div>
                <span className="text-sm font-bold text-white">Voir mon panier</span>
              </div>
              <span className="text-sm font-black text-white">
                {formatCfa(cart?.total ?? 0)}
              </span>
            </Link>
          </div>
        ) : null}

        <nav
          className="shrink-0 fixed bottom-0 w-full bg-white border-t border-gray-100 px-6 pt-3 pb-[34px] z-50 flex justify-between items-center"
          style={{ viewTransitionName: "main-nav" as never }}
        >
          <Link href="/" className="flex flex-col items-center gap-1 group">
            <iconify-icon icon="lucide:home" className="text-2xl text-orange-500"></iconify-icon>
            <span className="text-[10px] font-bold text-orange-500">Accueil</span>
          </Link>
          <Link href="/explore" className="flex flex-col items-center gap-1 group">
            <iconify-icon icon="lucide:search" className="text-2xl text-gray-300 group-hover:text-gray-500 transition-colors"></iconify-icon>
            <span className="text-[10px] font-medium text-gray-400">Explorer</span>
          </Link>
          <Link href="/orders" className="flex flex-col items-center gap-1 group">
            <iconify-icon icon="lucide:shopping-bag" className="text-2xl text-gray-300 group-hover:text-gray-500 transition-colors"></iconify-icon>
            <span className="text-[10px] font-medium text-gray-400">Commandes</span>
          </Link>
          <Link href="/profile/wallet" className="flex flex-col items-center gap-1 group">
            <iconify-icon icon="lucide:wallet" className="text-2xl text-gray-300 group-hover:text-gray-500 transition-colors"></iconify-icon>
            <span className="text-[10px] font-medium text-gray-400">Portefeuille</span>
          </Link>
          <Link href="/profile" className="flex flex-col items-center gap-1 group">
            <iconify-icon icon="lucide:user" className="text-2xl text-gray-300 group-hover:text-gray-500 transition-colors"></iconify-icon>
            <span className="text-[10px] font-medium text-gray-400">Profil</span>
          </Link>
        </nav>
      </div>
    </>
  );
}
