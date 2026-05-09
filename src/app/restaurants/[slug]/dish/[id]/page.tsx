"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { fetchDishById, fetchRestaurantBySlug } from "../../../../../services/restaurants";
import { cartActions } from "../../../../../store/cartStore";
import { uiActions } from "../../../../../store/uiStore";
import type { Dish, DishOptionGroup, Restaurant } from "../../../../../types/restaurant";

const pageStyles = `
        body {
            font-family: 'Inter', sans-serif;
            -webkit-font-smoothing: antialiased;
            -moz-osx-font-smoothing: grayscale;
            background-color: #ffffff;
        }
        .no-scrollbar::-webkit-scrollbar {
            display: none;
        }
        .no-scrollbar {
            -ms-overflow-style: none;
            scrollbar-width: none;
        }

        @view-transition {
            navigation: auto;
        }
        ::view-transition-old(main-content) {
            animation: 0.25s ease-out both fade-out;
        }
        ::view-transition-new(main-content) {
            animation: 0.25s ease-in 0.1s both fade-in;
        }
        @keyframes fade-out { from { opacity: 1; } to { opacity: 0; } }
        @keyframes fade-in { from { opacity: 0; } to { opacity: 1; } }

        ::view-transition-old(main-nav),
        ::view-transition-new(main-nav) {
            animation: none;
            mix-blend-mode: normal;
        }
    `;

type SelectedOptions = Record<string, string[]>;

function formatCfa(value: number) {
  return `${Math.round(value).toLocaleString("fr-FR")} CFA`;
}

function getParam(value: string | string[] | undefined) {
  if (typeof value === "string") return value;
  if (Array.isArray(value)) return value[0] ?? "";
  return "";
}

function getDefaultSelection(groups: DishOptionGroup[] | undefined): SelectedOptions {
  const selected: SelectedOptions = {};
  (groups ?? []).forEach((group) => {
    if (group.required && group.options.length > 0) {
      selected[group.id] = [group.options[0].id];
    }
  });
  return selected;
}

export default function DishPage() {
  const router = useRouter();
  const params = useParams<{ slug: string; id: string }>();
  const slug = getParam(params?.slug);
  const id = getParam(params?.id);

  const [restaurant, setRestaurant] = useState<Restaurant | null>(null);
  const [dish, setDish] = useState<Dish | null>(null);
  const [quantity, setQuantity] = useState(1);
  const [notes, setNotes] = useState("");
  const [selectedOptions, setSelectedOptions] = useState<SelectedOptions>({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!slug || !id) return;
    let mounted = true;

    const run = async () => {
      setLoading(true);
      try {
        const [restaurantData, dishData] = await Promise.all([
          fetchRestaurantBySlug(slug),
          fetchDishById(id),
        ]);
        if (!mounted) return;
        setRestaurant(restaurantData);
        setDish(dishData);
        setSelectedOptions(getDefaultSelection(dishData.optionGroups));
        setError(null);
      } catch {
        if (!mounted) return;
        setError("Plat indisponible.");
      } finally {
        if (mounted) setLoading(false);
      }
    };

    void run();
    return () => {
      mounted = false;
    };
  }, [id, slug]);

  const optionPriceDelta = useMemo(() => {
    if (!dish?.optionGroups) return 0;
    return dish.optionGroups.reduce((sum, group) => {
      const ids = selectedOptions[group.id] ?? [];
      const selected = group.options.filter((option) => ids.includes(option.id));
      return sum + selected.reduce((groupSum, option) => groupSum + (option.priceDelta ?? 0), 0);
    }, 0);
  }, [dish?.optionGroups, selectedOptions]);

  const selectedOptionLabels = useMemo(() => {
    if (!dish?.optionGroups) return [];
    return dish.optionGroups.flatMap((group) => {
      const ids = selectedOptions[group.id] ?? [];
      return group.options
        .filter((option) => ids.includes(option.id))
        .map((option) =>
          option.priceDelta ? `${option.name} (+${formatCfa(option.priceDelta)})` : option.name
        );
    });
  }, [dish?.optionGroups, selectedOptions]);

  const totalPrice = useMemo(() => {
    if (!dish) return 0;
    return (dish.price + optionPriceDelta) * quantity;
  }, [dish, optionPriceDelta, quantity]);

  const toggleOption = (group: DishOptionGroup, optionId: string) => {
    setSelectedOptions((prev) => {
      const current = prev[group.id] ?? [];
      const isSingle = (group.maxSelect ?? 1) <= 1;

      if (isSingle) {
        return { ...prev, [group.id]: [optionId] };
      }

      const exists = current.includes(optionId);
      if (exists) {
        return { ...prev, [group.id]: current.filter((idValue) => idValue !== optionId) };
      }

      const max = group.maxSelect ?? current.length + 1;
      const next = [...current, optionId].slice(-max);
      return { ...prev, [group.id]: next };
    });
  };

  const addToCart = async () => {
    if (!dish || !restaurant) return;
    if (dish.isAvailable === false) return;

    setSaving(true);
    try {
      await cartActions.addItem(
        {
          dish,
          quantity,
          selectedOptions: selectedOptionLabels,
          notes: notes.trim() || undefined,
        },
        restaurant.deliveryFee ?? 0
      );
      uiActions.showToast("Ajoute au panier.", "success");
      router.push("/cart");
    } catch {
      uiActions.showToast("Impossible d'ajouter ce plat.", "error");
    } finally {
      setSaving(false);
    }
  };

  const image = dish?.imageUrl || "/assets/external/IMG-20260211-WA0003-40034dd62e.jpg";

  return (
    <>
      <style dangerouslySetInnerHTML={{ __html: pageStyles }} />
      <div className="w-full h-screen flex flex-col relative bg-white overflow-hidden">
        <header className="absolute top-0 left-0 right-0 z-40 pt-14 px-5 flex justify-between">
          <Link
            href={`/restaurants/${slug}/menu`}
            className="w-11 h-11 rounded-full bg-white/90 backdrop-blur-sm flex items-center justify-center shadow-lg border border-white/50"
          >
            <iconify-icon icon="lucide:chevron-left" className="text-gray-900 text-2xl"></iconify-icon>
          </Link>
          <button
            type="button"
            className="w-11 h-11 rounded-full bg-white/90 backdrop-blur-sm flex items-center justify-center shadow-lg border border-white/50"
          >
            <iconify-icon icon="lucide:heart" className="text-orange-500 text-xl"></iconify-icon>
          </button>
        </header>

        <main style={{ viewTransitionName: "main-content" as never }} className="flex-1 overflow-y-auto no-scrollbar pb-48">
          <div className="relative h-[400px] w-full">
            <img src={image} alt={dish?.name || "Plat"} className="w-full h-full object-cover" />
            <div className="absolute bottom-0 left-0 right-0 h-24 bg-gradient-to-t from-white to-transparent"></div>
          </div>

          <div className="relative px-6 -mt-10 bg-white rounded-t-[3rem] pt-8">
            {loading ? <p className="text-xs text-gray-400">Chargement...</p> : null}
            {error ? <p className="text-xs text-red-500">{error}</p> : null}

            {!loading && !error && dish ? (
              <>
                <div className="flex justify-between items-start mb-2">
                  <h1 className="text-2xl font-black text-gray-900">{dish.name}</h1>
                  <span className="text-2xl font-black text-orange-500">{formatCfa(dish.price)}</span>
                </div>

                <div className="flex items-center gap-4 mb-6">
                  <div className="flex items-center gap-1 bg-amber-50 px-2 py-1 rounded-lg">
                    <iconify-icon icon="lucide:star" className="text-amber-500"></iconify-icon>
                    <span className="text-sm font-bold text-amber-700">
                      {(restaurant?.rating ?? 0).toFixed(1)}
                    </span>
                  </div>
                  <div className="flex items-center gap-1 text-gray-400 text-sm font-medium">
                    <iconify-icon icon="lucide:clock" className="text-lg"></iconify-icon>
                    <span>{restaurant?.deliveryTimeMin ?? 15}-{restaurant?.deliveryTimeMax ?? 20} min</span>
                  </div>
                </div>

                <p className="text-gray-500 text-sm leading-relaxed mb-8">
                  {dish.description || "Description indisponible."}
                </p>

                {(dish.optionGroups ?? []).length > 0 ? (
                  <div className="space-y-8">
                    {(dish.optionGroups ?? []).map((group) => {
                      const selected = selectedOptions[group.id] ?? [];
                      const single = (group.maxSelect ?? 1) <= 1;
                      return (
                        <div key={group.id}>
                          <div className="flex justify-between items-center mb-4">
                            <h3 className="text-lg font-bold text-gray-900">{group.name}</h3>
                            {group.required ? (
                              <span className="text-xs font-bold text-orange-500 bg-orange-50 px-3 py-1 rounded-full uppercase">
                                Obligatoire
                              </span>
                            ) : null}
                          </div>
                          <div className="space-y-3">
                            {group.options.map((option) => {
                              const isChecked = selected.includes(option.id);
                              return (
                                <button
                                  key={option.id}
                                  type="button"
                                  onClick={() => toggleOption(group, option.id)}
                                  className={`w-full flex items-center justify-between p-4 rounded-2xl border ${
                                    isChecked
                                      ? "border-orange-500 bg-orange-50/50"
                                      : "border-gray-100 bg-white"
                                  }`}
                                >
                                  <div className="flex items-center gap-3">
                                    <div
                                      className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${
                                        isChecked ? "border-orange-500" : "border-gray-300"
                                      }`}
                                    >
                                      {isChecked ? (
                                        <div
                                          className={`${
                                            single ? "rounded-full" : "rounded-sm"
                                          } w-2.5 h-2.5 bg-orange-500`}
                                        ></div>
                                      ) : null}
                                    </div>
                                    <span className="font-bold text-gray-900">{option.name}</span>
                                  </div>
                                  <span className="text-sm font-bold text-gray-500">
                                    {option.priceDelta ? `+${formatCfa(option.priceDelta)}` : "+0 CFA"}
                                  </span>
                                </button>
                              );
                            })}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                ) : null}

                <div className="mt-8">
                  <h3 className="text-lg font-bold text-gray-900 mb-4">Instructions speciales</h3>
                  <textarea
                    value={notes}
                    onChange={(event) => setNotes(event.target.value)}
                    placeholder="Ex: Sans oignons, sauce a part..."
                    className="w-full bg-gray-50 rounded-2xl p-4 text-sm outline-none border border-transparent focus:border-orange-200 transition-all h-24 resize-none"
                  ></textarea>
                </div>
              </>
            ) : null}
          </div>
        </main>

        <div className="fixed bottom-[88px] left-0 right-0 bg-white/80 backdrop-blur-md px-5 py-4 border-t border-gray-100 flex items-center gap-4 z-40">
          <div className="flex items-center bg-gray-100 rounded-full p-1">
            <button
              type="button"
              onClick={() => setQuantity((value) => Math.max(1, value - 1))}
              className="w-9 h-9 rounded-full bg-white flex items-center justify-center shadow-sm text-gray-400"
            >
              <iconify-icon icon="lucide:minus"></iconify-icon>
            </button>
            <span className="w-10 text-center font-bold text-gray-900">{quantity}</span>
            <button
              type="button"
              onClick={() => setQuantity((value) => value + 1)}
              className="w-9 h-9 rounded-full bg-white flex items-center justify-center shadow-sm text-orange-500"
            >
              <iconify-icon icon="lucide:plus"></iconify-icon>
            </button>
          </div>
          <button
            type="button"
            onClick={() => void addToCart()}
            disabled={saving || !dish || dish.isAvailable === false}
            className="flex-1 bg-orange-500 text-white rounded-full py-4 flex items-center justify-center gap-3 shadow-lg shadow-orange-100 active:scale-95 transition-transform disabled:opacity-60"
          >
            <span className="font-black uppercase tracking-wider">
              {dish?.isAvailable === false ? "Indisponible" : saving ? "Ajout..." : "Ajouter"}
            </span>
            <span className="h-4 w-[1px] bg-white/30"></span>
            <span className="font-black">{formatCfa(totalPrice)}</span>
          </button>
        </div>

        <nav
          style={{ viewTransitionName: "main-nav" as never }}
          className="shrink-0 fixed bottom-0 w-full bg-white border-t border-gray-100 px-6 pt-3 pb-[34px] z-50 flex justify-between items-center"
        >
          <Link href="/" className="flex flex-col items-center gap-1 group">
            <iconify-icon icon="lucide:home" className="text-2xl text-gray-300 group-hover:text-orange-500 transition-colors"></iconify-icon>
            <span className="text-[10px] font-medium text-gray-400 group-hover:text-orange-500 transition-colors">Accueil</span>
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
