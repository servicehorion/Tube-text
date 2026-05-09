"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import SearchResultCard from "../../components/restaurants/SearchResultCard";
import BottomNav from "../../components/ui/BottomNav";
import { useAuth } from "../../hooks/useAuth";
import { useAppShellData } from "../../hooks/useAppShellData";
import { fetchRestaurants } from "../../services/restaurants";
import type { Restaurant } from "../../types/restaurant";

const pageStyles =
  "\n        body {\n            font-family: 'Inter', sans-serif;\n            -webkit-font-smoothing: antialiased;\n            -moz-osx-font-smoothing: grayscale;\n        }\n        .no-scrollbar::-webkit-scrollbar {\n            display: none;\n        }\n        .no-scrollbar {\n            -ms-overflow-style: none;\n            scrollbar-width: none;\n        }\n        html {\n            background-color: #ffffff;\n        }\n        @view-transition {\n            navigation: auto;\n        }\n        ::view-transition-old(main-nav),\n        ::view-transition-new(main-nav),\n        ::view-transition-old(header-bar),\n        ::view-transition-new(header-bar) {\n            animation: none;\n            mix-blend-mode: normal;\n        }\n        ::view-transition-old(main-content) {\n            animation: 0.25s ease-out both fade-out;\n        }\n        ::view-transition-new(main-content) {\n            animation: 0.25s ease-in 0.1s both fade-in;\n        }\n        @keyframes fade-out {\n            from { opacity: 1; }\n            to { opacity: 0; }\n        }\n        @keyframes fade-in {\n            from { opacity: 0; }\n            to { opacity: 1; }\n        }\n    ";

type SortFilter = "delivery_time" | "fee" | undefined;

export default function Page() {
  const searchParams = useSearchParams();
  const { user } = useAuth();
  const shell = useAppShellData();

  const [inputValue, setInputValue] = useState(searchParams.get("q") ?? "");
  const [submittedQuery, setSubmittedQuery] = useState(searchParams.get("q") ?? "");
  const [minRating, setMinRating] = useState<number | undefined>(4);
  const [sort, setSort] = useState<SortFilter>();
  const [results, setResults] = useState<Restaurant[]>([]);
  const [page, setPage] = useState(0);
  const [loading, setLoading] = useState(false);
  const [hasMore, setHasMore] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [retrySeed, setRetrySeed] = useState(0);

  const limit = 6;

  useEffect(() => {
    setInputValue(searchParams.get("q") ?? "");
    setSubmittedQuery(searchParams.get("q") ?? "");
    setPage(0);
  }, [searchParams]);

  useEffect(() => {
    let cancelled = false;
    async function load() {
      setLoading(true);
      setLoadError(null);
      try {
        const data = await fetchRestaurants(submittedQuery || undefined, undefined, page, limit, {
          minRating,
          sort,
        });
        if (cancelled) return;
        setResults((prev) => (page === 0 ? data : [...prev, ...data]));
        setHasMore(data.length === limit);
      } catch {
        if (!cancelled) {
          setResults((prev) => (page === 0 ? [] : prev));
          setHasMore(false);
          setLoadError("Recherche indisponible hors connexion.");
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    void load();
    return () => {
      cancelled = true;
    };
  }, [submittedQuery, minRating, sort, page, retrySeed]);

  const totalLabel = useMemo(() => results.length, [results]);

  return (
    <>
      <style dangerouslySetInnerHTML={{ __html: pageStyles }} />
      <div id="search-react-root" className="w-full h-screen bg-white flex flex-col overflow-hidden">
        <header
          className="shrink-0 pt-14 px-5 pb-4 bg-white sticky top-0 z-30"
          style={{ viewTransitionName: "header-bar" as never }}
        >
          <div className="flex items-center justify-between mb-6">
            <div className="flex flex-col">
              <span className="text-[10px] text-gray-400 uppercase tracking-wider font-bold">
                Livrer à
              </span>
              <div className="flex items-center gap-1 cursor-pointer">
                <iconify-icon icon="lucide:map-pin" className="text-orange-500 text-lg"></iconify-icon>
                <span className="font-bold text-gray-900">{shell.addressLine}</span>
                <iconify-icon icon="lucide:chevron-down" className="text-gray-400"></iconify-icon>
              </div>
            </div>
            <Link
              href="/profile"
              className="w-10 h-10 rounded-full bg-amber-100 flex items-center justify-center overflow-hidden"
            >
              {shell.profileImage ?? user?.avatarUrl ? (
                <img
                  src={shell.profileImage ?? user?.avatarUrl}
                  alt="Profile"
                  className="w-full h-full object-cover"
                />
              ) : null}
            </Link>
          </div>

          <form
            className="relative flex items-center gap-3"
            onSubmit={(event) => {
              event.preventDefault();
              setPage(0);
              setSubmittedQuery(inputValue.trim());
            }}
          >
            <div className="relative flex-1">
              <iconify-icon
                icon="lucide:search"
                className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 text-xl"
              ></iconify-icon>
              <input
                type="text"
                value={inputValue}
                onChange={(event) => setInputValue(event.target.value)}
                placeholder="Chercher restaurants..."
                className="w-full bg-gray-100 rounded-2xl py-4 pl-12 pr-4 text-sm focus:ring-2 focus:ring-amber-200 outline-none transition-all"
              />
            </div>
            <button
              type="submit"
              className="w-12 h-12 bg-gray-100 rounded-2xl flex items-center justify-center text-orange-500"
              aria-label="Lancer la recherche"
            >
              <iconify-icon icon="lucide:sliders-horizontal" className="text-xl"></iconify-icon>
            </button>
          </form>
        </header>

        <main className="flex-1 overflow-y-auto" style={{ viewTransitionName: "main-content" as never }}>
          <section className="px-5 mt-4">
            <div className="flex overflow-x-auto gap-3 no-scrollbar pb-2">
              <button
                type="button"
                onClick={() => {
                  setPage(0);
                  setMinRating((prev) => (prev ? undefined : 4));
                }}
                className={`shrink-0 px-4 py-2 rounded-full text-xs font-bold flex items-center gap-2 ${
                  minRating ? "bg-orange-500 text-white" : "bg-gray-100 text-gray-600"
                }`}
              >
                <iconify-icon icon="lucide:star" className="text-sm"></iconify-icon>
                Note (4.0+)
              </button>
              <button
                type="button"
                onClick={() => {
                  setPage(0);
                  setSort("delivery_time");
                }}
                className={`shrink-0 px-4 py-2 rounded-full text-xs font-bold ${
                  sort === "delivery_time" ? "bg-orange-500 text-white" : "bg-gray-100 text-gray-600"
                }`}
              >
                Temps de livraison
              </button>
              <button
                type="button"
                onClick={() => {
                  setPage(0);
                  setSort("fee");
                }}
                className={`shrink-0 px-4 py-2 rounded-full text-xs font-bold ${
                  sort === "fee" ? "bg-orange-500 text-white" : "bg-gray-100 text-gray-600"
                }`}
              >
                Prix
              </button>
              <button
                type="button"
                onClick={() => {
                  setPage(0);
                  setSort(undefined);
                }}
                className={`shrink-0 px-4 py-2 rounded-full text-xs font-bold ${
                  !sort ? "bg-orange-500 text-white" : "bg-gray-100 text-gray-600"
                }`}
              >
                Réinitialiser
              </button>
            </div>
            <div className="mt-4 flex items-center justify-between">
              <p className="text-sm text-gray-500 font-medium">
                <span className="font-bold text-gray-900">{totalLabel}</span> établissements trouvés
              </p>
            </div>
          </section>

          <section className="px-5 mt-6 space-y-6 pb-32">
            {loadError ? (
              <div className="bg-white border border-red-100 rounded-2xl p-4 flex items-center justify-between gap-3">
                <p className="text-xs font-semibold text-red-500">{loadError}</p>
                <button
                  type="button"
                  onClick={() => {
                    setLoadError(null);
                    setPage(0);
                    setRetrySeed((v) => v + 1);
                  }}
                  className="px-3 py-1.5 rounded-xl bg-red-500 text-white text-xs font-bold"
                >
                  Reessayer
                </button>
              </div>
            ) : null}

            {results.map((restaurant) => (
              <SearchResultCard key={restaurant.id} restaurant={restaurant} />
            ))}

            {loading ? (
              <div className="text-center text-sm text-gray-400 py-2">Chargement...</div>
            ) : null}

            {!loading && hasMore ? (
              <div className="flex justify-center">
                <button
                  type="button"
                  onClick={() => setPage((prev) => prev + 1)}
                  className="px-5 py-2 rounded-xl text-sm font-bold bg-gray-100 text-gray-700"
                >
                  Voir plus
                </button>
              </div>
            ) : null}
          </section>
        </main>

        <BottomNav active="search" />
      </div>
    </>
  );
}
