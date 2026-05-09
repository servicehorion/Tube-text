"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import BottomNav from "../../../../components/ui/BottomNav";
import { fetchOrderById, rateOrder } from "../../../../services/orders";
import { uiActions } from "../../../../store/uiStore";
import type { Order } from "../../../../types/order";

const pageStyles =
  "\n        body {\n            font-family: 'Inter', sans-serif;\n            -webkit-font-smoothing: antialiased;\n            -moz-osx-font-smoothing: grayscale;\n        }\n        .no-scrollbar::-webkit-scrollbar {\n            display: none;\n        }\n        .no-scrollbar {\n            -ms-overflow-style: none;\n            scrollbar-width: none;\n        }\n        @view-transition { navigation: auto; }\n        ::view-transition-old(main-content) { animation: 0.25s ease-out both fade-out; }\n        ::view-transition-new(main-content) { animation: 0.25s ease-in 0.1s both fade-in; }\n        @keyframes fade-out { from { opacity: 1; } to { opacity: 0; } }\n        @keyframes fade-in { from { opacity: 0; } to { opacity: 1; } }\n        ::view-transition-old(main-header), ::view-transition-new(main-header),\n        ::view-transition-old(bottom-nav), ::view-transition-new(bottom-nav) {\n            animation: none;\n            mix-blend-mode: normal;\n        }\n    ";

const TAGS = [
  "Livraison rapide",
  "Plat bien chaud",
  "Livreur poli",
  "Excellent goût",
  "Bon packaging",
];

function ratingLabel(rating: number) {
  if (rating >= 5) return "Exceptionnel";
  if (rating >= 4) return "Très satisfait";
  if (rating >= 3) return "Correct";
  if (rating >= 2) return "Moyen";
  return "À améliorer";
}

export default function Page() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const orderId = String(params?.id ?? "");
  const [order, setOrder] = useState<Order | null>(null);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let mounted = true;
    if (!orderId) {
      setError("Commande introuvable.");
      setLoading(false);
      return () => {
        mounted = false;
      };
    }

    const load = async () => {
      try {
        setLoading(true);
        const data = await fetchOrderById(orderId);
        if (!mounted) return;
        setOrder(data);
        setRating(data.rating ?? 5);
        setComment(data.ratingComment ?? "");
        setError(null);
      } catch {
        if (!mounted) return;
        setOrder(null);
        setError("Impossible de charger cette commande.");
      } finally {
        if (!mounted) return;
        setLoading(false);
      }
    };
    void load();
    return () => {
      mounted = false;
    };
  }, [orderId]);

  const mergedComment = useMemo(() => {
    if (!selectedTags.length) return comment.trim();
    const tagPart = selectedTags.join(", ");
    if (!comment.trim()) return tagPart;
    return `${tagPart} — ${comment.trim()}`;
  }, [comment, selectedTags]);

  const onToggleTag = (tag: string) => {
    setSelectedTags((prev) =>
      prev.includes(tag) ? prev.filter((entry) => entry !== tag) : [...prev, tag]
    );
  };

  const onSubmit = async () => {
    if (!orderId) return;
    try {
      setSubmitting(true);
      await rateOrder(orderId, rating, mergedComment || undefined);
      uiActions.showToast("Merci pour votre avis.", "success");
      router.push(`/orders/${orderId}`);
    } catch {
      uiActions.showToast("Impossible d'enregistrer votre avis.", "error");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      <style dangerouslySetInnerHTML={{ __html: pageStyles }} />
      <div className="w-full min-h-screen bg-white flex flex-col">
        <header
          className="shrink-0 pt-14 px-5 pb-4 bg-white sticky top-0 z-30"
          style={{ viewTransitionName: "main-header" as never }}
        >
          <div className="flex items-center justify-between">
            <Link
              id="nav-back-history"
              href={`/orders/${orderId}`}
              className="w-10 h-10 flex items-center justify-center bg-gray-100 rounded-xl"
            >
              <iconify-icon
                icon="lucide:chevron-left"
                className="text-xl text-gray-900"
              ></iconify-icon>
            </Link>
            <h1 className="font-bold text-gray-900">Noter ma commande</h1>
            <div className="w-10"></div>
          </div>
        </header>

        <main
          className="flex-1 overflow-y-auto px-5 pt-4 pb-24"
          style={{ viewTransitionName: "main-content" as never }}
        >
          {loading ? (
            <div className="py-10 text-center text-sm text-gray-400 font-medium">Chargement...</div>
          ) : null}
          {!loading && error ? (
            <div className="bg-white border border-red-100 rounded-2xl p-4 flex items-center justify-between gap-3">
              <p className="text-xs font-semibold text-red-500">{error}</p>
              <Link
                href="/orders"
                className="px-3 py-1.5 rounded-xl bg-red-500 text-white text-xs font-bold"
              >
                Retour
              </Link>
            </div>
          ) : null}

          {!loading && !error && order ? (
            <>
              <div className="flex flex-col items-center mb-8">
                <div className="w-24 h-24 rounded-full overflow-hidden border-4 border-amber-50 shadow-sm mb-4 bg-gray-100">
                  {order.restaurant.imageUrl ? (
                    <img
                      src={order.restaurant.imageUrl}
                      alt={order.restaurant.name}
                      className="w-full h-full object-cover"
                    />
                  ) : null}
                </div>
                <h2 className="text-xl font-extrabold text-gray-900">{order.restaurant.name}</h2>
                <p className="text-sm text-gray-400 mt-1">
                  Commande #{order.id.slice(0, 8).toUpperCase()}
                </p>
              </div>

              <div className="bg-orange-50/50 rounded-[2.5rem] p-8 flex flex-col items-center mb-8">
                <span className="text-sm font-bold text-orange-600 uppercase tracking-widest mb-4">
                  Quelle est votre note ?
                </span>
                <div className="flex gap-2 mb-2">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      onClick={() => setRating(star)}
                      className="leading-none"
                    >
                      <iconify-icon
                        icon="lucide:star"
                        className={`text-4xl ${
                          star <= rating ? "text-amber-500" : "text-gray-200"
                        }`}
                      ></iconify-icon>
                    </button>
                  ))}
                </div>
                <span className="text-lg font-bold text-gray-900">{ratingLabel(rating)}</span>
              </div>

              <div className="mb-8">
                <h3 className="text-sm font-bold text-gray-900 mb-4">Qu&apos;est-ce qui vous a plu ?</h3>
                <div className="flex flex-wrap gap-2">
                  {TAGS.map((tag) => {
                    const active = selectedTags.includes(tag);
                    return (
                      <button
                        key={tag}
                        type="button"
                        onClick={() => onToggleTag(tag)}
                        className={
                          active
                            ? "px-4 py-2 rounded-full border border-orange-500 bg-orange-500 text-white text-xs font-semibold"
                            : "px-4 py-2 rounded-full border border-gray-100 bg-gray-50 text-gray-500 text-xs font-semibold"
                        }
                      >
                        {tag}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="mb-10">
                <h3 className="text-sm font-bold text-gray-900 mb-4">Votre avis détaillé</h3>
                <textarea
                  id="rating-comment"
                  value={comment}
                  onChange={(event) => setComment(event.target.value)}
                  placeholder="Partagez votre expérience…"
                  className="w-full bg-gray-50 border border-gray-100 rounded-3xl p-5 text-sm min-h-[140px] focus:ring-2 focus:ring-amber-200 outline-none transition-all placeholder:text-gray-300"
                ></textarea>
              </div>

              <button
                id="submit-rating-btn"
                onClick={() => void onSubmit()}
                disabled={submitting}
                className="w-full bg-orange-500 py-5 rounded-[2rem] text-white font-bold text-center block shadow-lg shadow-orange-100 active:scale-[0.98] transition-all disabled:opacity-70"
              >
                {submitting ? "Envoi..." : "Envoyer mon avis"}
              </button>
            </>
          ) : null}
        </main>

        <BottomNav active="orders" />
      </div>
    </>
  );
}
