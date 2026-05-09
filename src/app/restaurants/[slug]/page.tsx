"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useMemo, useState, useSyncExternalStore } from "react";
import { fetchRestaurantBySlug, fetchRestaurantMenu } from "../../../services/restaurants";
import { cartActions, cartStore } from "../../../store/cartStore";
import type { MenuSection, Restaurant } from "../../../types/restaurant";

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

function formatCfa(value: number) {
  return `${Math.round(value).toLocaleString("fr-FR")} CFA`;
}

function getSlug(value: string | string[] | undefined) {
  if (typeof value === "string") return value;
  if (Array.isArray(value)) return value[0] ?? "";
  return "";
}

export default function RestaurantPage() {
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
        setError("Restaurant indisponible.");
      } finally {
        if (mounted) setLoading(false);
      }
    };

    void run();
    return () => {
      mounted = false;
    };
  }, [slug]);

  const allDishes = useMemo(() => menu.flatMap((section) => section.items), [menu]);
  const featuredDishes = useMemo(() => allDishes.slice(0, 4), [allDishes]);
  const selectedSection = useMemo(
    () => menu.find((section) => section.id === activeSection) ?? menu[0],
    [activeSection, menu]
  );

  const heroImage = restaurant?.imageUrl || "/assets/external/6ee8e071cf1c24af0359029704e57041-99f67eb2ec.jpg";

  return (
    <>
      <style dangerouslySetInnerHTML={{ __html: pageStyles }} />
      <div className="w-full h-screen flex flex-col bg-white overflow-hidden">
        <main
          className="flex-1 overflow-y-auto relative pb-32"
          style={{ viewTransitionName: "main-content" as never }}
        >
          <div className="relative h-72 w-full">
            <img src={heroImage} alt={restaurant?.name || "Restaurant"} className="w-full h-full object-cover" />

            <div className="absolute top-14 left-5 right-5 flex items-center justify-between">
              <Link
                href="/restaurants"
                className="w-10 h-10 bg-white/90 backdrop-blur-md rounded-full flex items-center justify-center shadow-md"
              >
                <iconify-icon icon="lucide:chevron-left" className="text-gray-900 text-2xl"></iconify-icon>
              </Link>
              <div className="flex gap-3">
                <button
                  type="button"
                  className="w-10 h-10 bg-white/90 backdrop-blur-md rounded-full flex items-center justify-center shadow-md"
                >
                  <iconify-icon icon="lucide:heart" className="text-orange-500 text-xl"></iconify-icon>
                </button>
                <button
                  type="button"
                  className="w-10 h-10 bg-white/90 backdrop-blur-md rounded-full flex items-center justify-center shadow-md"
                >
                  <iconify-icon icon="lucide:share-2" className="text-gray-900 text-xl"></iconify-icon>
                </button>
              </div>
            </div>
          </div>

          <div className="mt-6 px-5">
            <div className="flex items-start justify-between">
              <div className="flex-1">
                <h1 className="text-2xl font-black text-gray-900 leading-tight italic uppercase">
                  {restaurant?.name || "Restaurant"}
                </h1>
                <p className="text-sm text-gray-500 mt-1">
                  {restaurant?.description || restaurant?.category || "Cuisine"}
                </p>
              </div>
              <div className="bg-amber-100 px-3 py-1 rounded-xl flex items-center gap-1.5 shrink-0">
                <iconify-icon icon="lucide:star" className="text-amber-600 text-sm"></iconify-icon>
                <span className="text-sm font-bold text-amber-900">
                  {(restaurant?.rating ?? 0).toFixed(1)}
                </span>
              </div>
            </div>

            <div className="flex items-center gap-4 mt-6 border-y border-gray-100 py-4">
              <div className="flex flex-col items-center flex-1 border-r border-gray-100">
                <div className="flex items-center gap-1 text-orange-500 mb-1">
                  <iconify-icon icon="lucide:clock" className="text-lg"></iconify-icon>
                </div>
                <span className="text-xs font-bold text-gray-900">
                  {restaurant?.deliveryTimeMin ?? 20}-{restaurant?.deliveryTimeMax ?? 30} min
                </span>
                <span className="text-[10px] text-gray-400">Livraison</span>
              </div>
              <div className="flex flex-col items-center flex-1 border-r border-gray-100">
                <div className="flex items-center gap-1 text-green-500 mb-1">
                  <iconify-icon icon="lucide:bike" className="text-lg"></iconify-icon>
                </div>
                <span className="text-xs font-bold text-gray-900 uppercase">
                  {(restaurant?.deliveryFee ?? 0) <= 0 ? "Gratuit" : formatCfa(restaurant?.deliveryFee ?? 0)}
                </span>
                <span className="text-[10px] text-gray-400">Frais</span>
              </div>
              <div className="flex flex-col items-center flex-1">
                <div className="flex items-center gap-1 text-blue-500 mb-1">
                  <iconify-icon icon="lucide:map-pin" className="text-lg"></iconify-icon>
                </div>
                <span className="text-xs font-bold text-gray-900">1.2 km</span>
                <span className="text-[10px] text-gray-400">Distance</span>
              </div>
            </div>
          </div>

          <section className="mt-8">
            <div className="flex overflow-x-auto gap-3 px-5 no-scrollbar">
              {menu.map((section) => (
                <button
                  key={section.id}
                  type="button"
                  onClick={() => setActiveSection(section.id)}
                  className={`px-6 py-2 rounded-full text-sm font-semibold whitespace-nowrap ${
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
            <div className="flex items-center justify-between mb-5">
              <h3 className="text-lg font-black text-gray-900 uppercase italic">
                {selectedSection?.title || "Les incontournables"}
              </h3>
              <Link href={`/restaurants/${slug}/menu`} className="text-xs font-bold text-orange-500 uppercase tracking-widest">
                Tout voir
              </Link>
            </div>

            {loading ? <p className="text-xs text-gray-400">Chargement...</p> : null}
            {error ? <p className="text-xs text-red-500">{error}</p> : null}
            {!loading && !error && featuredDishes.length === 0 ? (
              <p className="text-xs text-gray-400">Aucun plat disponible.</p>
            ) : null}

            <div className="space-y-4">
              {featuredDishes.map((dish) => (
                <Link
                  key={dish.id}
                  href={`/restaurants/${slug}/dish/${dish.id}`}
                  className="flex bg-white rounded-[2rem] border border-gray-100 p-3 shadow-sm items-center gap-4"
                >
                  <div className="w-24 h-24 rounded-2xl overflow-hidden shrink-0 bg-gray-100">
                    {dish.imageUrl ? (
                      <img src={dish.imageUrl} alt={dish.name} className="w-full h-full object-cover" />
                    ) : null}
                  </div>
                  <div className="flex-1 min-w-0">
                    <h4 className="font-bold text-gray-900 truncate">{dish.name}</h4>
                    <p className="text-xs text-gray-400 line-clamp-2 mt-1">{dish.description || "Plat du jour"}</p>
                    <div className="flex items-center justify-between mt-2">
                      <span className="text-sm font-black text-orange-600">{formatCfa(dish.price)}</span>
                      <span className="w-8 h-8 bg-orange-500 text-white rounded-full flex items-center justify-center shadow-lg shadow-orange-100">
                        <iconify-icon icon="lucide:plus"></iconify-icon>
                      </span>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </section>
        </main>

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

        <Link
          href="/cart"
          className="fixed bottom-24 right-5 w-14 h-14 bg-orange-600 text-white rounded-full flex items-center justify-center shadow-xl shadow-orange-200 z-40"
        >
          <iconify-icon icon="lucide:shopping-cart" className="text-2xl"></iconify-icon>
          <span className="absolute -top-1 -right-1 w-5 h-5 bg-black text-white text-[10px] font-bold rounded-full flex items-center justify-center">
            {cartCount}
          </span>
        </Link>
      </div>
    </>
  );
}
