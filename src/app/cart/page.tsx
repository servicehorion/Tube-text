"use client";

import Link from "next/link";
import { useEffect, useMemo, useState, useSyncExternalStore } from "react";
import { cartActions, cartStore, toCartItemKey } from "../../store/cartStore";
import { uiActions } from "../../store/uiStore";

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

function formatCFA(value: number): string {
  return `${Math.round(value).toLocaleString("fr-FR")} CFA`;
}

export default function Page() {
  const { cart, status } = useSyncExternalStore(
    cartStore.subscribe,
    cartStore.getState,
    cartStore.getState
  );
  const [promoCode, setPromoCode] = useState("");

  useEffect(() => {
    void cartActions.hydrate();
  }, []);

  const itemCount = useMemo(
    () => cart?.items.reduce((sum, item) => sum + item.quantity, 0) ?? 0,
    [cart]
  );

  const restaurantName = cart?.items[0]?.dish.name ? "Votre commande" : "Panier";

  const onApplyPromo = async () => {
    const code = promoCode.trim().toUpperCase();
    if (!code || !cart) return;
    if (code === "PROMO10") {
      await cartActions.applyPromo({ code, discountPercent: 10 });
      uiActions.showToast("Code promo applique.", "success");
      return;
    }
    if (code === "MIAM500") {
      await cartActions.applyPromo({ code, discountAmount: 500 });
      uiActions.showToast("Code promo applique.", "success");
      return;
    }
    uiActions.showToast("Code promo invalide.", "error");
  };

  return (
    <>
      <style dangerouslySetInnerHTML={{ __html: pageStyles }} />
      <div className="w-full h-screen bg-white flex flex-col">
        <header className="shrink-0 pt-14 px-5 pb-4 bg-white sticky top-0 z-30">
          <div className="flex items-center justify-between">
            <Link id="back-button" href="/" className="w-10 h-10 rounded-full bg-gray-100 flex items-center justify-center text-gray-900">
              <iconify-icon icon="lucide:chevron-left" className="text-xl"></iconify-icon>
            </Link>
            <div className="flex items-center gap-2">
              <img src="/assets/external/logo_Miam-Yum_6_orange-removebg-preview-80e25c0838.png" alt="Miam-Yum" className="h-9 w-auto object-contain" />
              <h1 className="text-lg font-bold text-gray-900">Panier</h1>
            </div>
            <div className="w-10"></div>
          </div>
        </header>

        <main style={{ viewTransitionName: "main-content" as never }} className="flex-1 overflow-y-auto px-5 pb-40">
          <div className="flex items-center gap-4 py-6 border-b border-gray-50">
            <div className="w-14 h-14 rounded-2xl overflow-hidden shadow-sm bg-gray-50">
              <img src="/assets/external/photo-1513104890138-7c749659a591-2ae374604d.jpg" className="w-full h-full object-cover" alt="Restaurant" />
            </div>
            <div>
              <h2 className="font-bold text-gray-900">{restaurantName}</h2>
              <p className="text-xs text-gray-400">{itemCount} article(s)</p>
            </div>
          </div>

          <div className="mt-6 space-y-6">
            {status === "loading" && (
              <div className="text-center py-8 text-gray-400 text-sm">Chargement du panier...</div>
            )}

            {status !== "loading" && (!cart || cart.items.length === 0) && (
              <div className="text-center py-10">
                <iconify-icon icon="lucide:shopping-cart" className="text-5xl text-gray-300"></iconify-icon>
                <p className="text-sm text-gray-500 mt-4">Votre panier est vide</p>
                <Link href="/restaurants" className="mt-4 inline-block text-orange-500 font-bold text-sm">
                  Explorer les restaurants
                </Link>
              </div>
            )}

            {cart?.items.map((item) => {
              const key = toCartItemKey(item);
              return (
                <div key={key} className="flex items-center gap-4">
                  <div className="w-20 h-20 rounded-2xl bg-gray-50 overflow-hidden shrink-0">
                    {item.dish.imageUrl ? (
                      <img src={item.dish.imageUrl} className="w-full h-full object-cover" alt={item.dish.name} />
                    ) : (
                      <div className="w-full h-full bg-orange-100 flex items-center justify-center">
                        <iconify-icon icon="lucide:utensils" className="text-orange-300 text-2xl"></iconify-icon>
                      </div>
                    )}
                  </div>
                  <div className="flex-1">
                    <div className="flex justify-between items-start">
                      <h3 className="font-bold text-gray-900">{item.dish.name}</h3>
                      <button
                        className="text-gray-300 hover:text-red-500 transition-colors"
                        onClick={() => void cartActions.removeItem(key)}
                        aria-label="Supprimer"
                      >
                        <iconify-icon icon="lucide:trash-2" className="text-lg"></iconify-icon>
                      </button>
                    </div>
                    {item.notes ? <p className="text-xs text-gray-400 mb-1">{item.notes}</p> : null}
                    {item.selectedOptions?.length ? (
                      <p className="text-xs text-gray-400 mb-1">{item.selectedOptions.join(", ")}</p>
                    ) : null}
                    <div className="flex items-center justify-between">
                      <span className="font-extrabold text-orange-600">{formatCFA(item.dish.price * item.quantity)}</span>
                      <div className="flex items-center gap-3 bg-gray-50 rounded-xl px-2 py-1">
                        <button
                          className="w-7 h-7 flex items-center justify-center text-gray-400 hover:text-gray-900"
                          onClick={() => void cartActions.updateQuantity(key, item.quantity - 1)}
                          aria-label="Réduire"
                        >
                          <iconify-icon icon="lucide:minus"></iconify-icon>
                        </button>
                        <span className="text-sm font-bold">{item.quantity}</span>
                        <button
                          className="w-7 h-7 flex items-center justify-center text-orange-500 hover:text-orange-600"
                          onClick={() => void cartActions.updateQuantity(key, item.quantity + 1)}
                          aria-label="Augmenter"
                        >
                          <iconify-icon icon="lucide:plus"></iconify-icon>
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="mt-10">
            <h4 className="text-sm font-bold text-gray-900 mb-3">Code Promo</h4>
            <div className="flex gap-3">
              <div className="relative flex-1">
                <iconify-icon icon="lucide:ticket" className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"></iconify-icon>
                <input
                  type="text"
                  value={promoCode}
                  onChange={(event) => setPromoCode(event.target.value)}
                  placeholder="Entrez votre code..."
                  className="w-full bg-gray-50 border border-gray-100 rounded-2xl py-3.5 pl-11 pr-4 text-sm focus:ring-2 focus:ring-orange-200 outline-none"
                />
              </div>
              <button onClick={() => void onApplyPromo()} className="bg-gray-900 text-white px-6 rounded-2xl text-sm font-bold">
                Appliquer
              </button>
            </div>
          </div>

          <div className="mt-10 bg-gray-50 rounded-3xl p-6">
            <div className="space-y-3">
              <div className="flex justify-between text-sm">
                <span className="text-gray-500">Sous-total</span>
                <span className="font-bold text-gray-900">{formatCFA(cart?.subtotal ?? 0)}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-500">Frais de livraison</span>
                <span className="font-bold text-gray-900">{formatCFA(cart?.deliveryFee ?? 0)}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-500">Reduction</span>
                <span className="font-bold text-gray-900">-{formatCFA(cart?.discount ?? 0)}</span>
              </div>
              <div className="pt-3 mt-3 border-t border-gray-200 flex justify-between items-center">
                <span className="text-base font-bold text-gray-900">Total</span>
                <span className="text-xl font-black text-orange-500">{formatCFA(cart?.total ?? 0)}</span>
              </div>
            </div>
          </div>

          <div className="fixed bottom-24 left-0 w-full px-5 z-40">
            <Link
              id="checkout-btn"
              href={cart && cart.items.length > 0 ? "/checkout" : "/restaurants"}
              className="flex items-center justify-between bg-orange-500 text-white p-5 rounded-[2rem] shadow-xl shadow-orange-200 transition-transform active:scale-[0.98]"
            >
              <span className="font-black uppercase tracking-wider">Passer la commande</span>
              <span className="bg-white/20 px-3 py-1 rounded-full text-sm font-bold">{formatCFA(cart?.total ?? 0)}</span>
            </Link>
          </div>
        </main>

        <nav style={{ viewTransitionName: "main-nav" as never }} className="shrink-0 fixed bottom-0 w-full bg-white border-t border-gray-100 px-6 pt-3 pb-[34px] z-50 flex justify-between items-center">
          <Link id="nav-home" href="/" className="flex flex-col items-center gap-1 group">
            <iconify-icon icon="lucide:home" className="text-2xl text-gray-300 group-hover:text-gray-500 transition-colors"></iconify-icon>
            <span className="text-[10px] font-medium text-gray-400">Accueil</span>
          </Link>
          <Link id="nav-search" href="/explore" className="flex flex-col items-center gap-1 group">
            <iconify-icon icon="lucide:search" className="text-2xl text-gray-300 group-hover:text-gray-500 transition-colors"></iconify-icon>
            <span className="text-[10px] font-medium text-gray-400">Explorer</span>
          </Link>
          <Link id="nav-orders" href="/orders" className="flex flex-col items-center gap-1 group">
            <iconify-icon icon="lucide:shopping-bag" className="text-2xl text-orange-500"></iconify-icon>
            <span className="text-[10px] font-bold text-orange-500">Commandes</span>
          </Link>
          <Link id="nav-wallet" href="/profile/wallet" className="flex flex-col items-center gap-1 group">
            <iconify-icon icon="lucide:wallet" className="text-2xl text-gray-300 group-hover:text-gray-500 transition-colors"></iconify-icon>
            <span className="text-[10px] font-medium text-gray-400">Portefeuille</span>
          </Link>
          <Link id="nav-profile" href="/profile" className="flex flex-col items-center gap-1 group">
            <iconify-icon icon="lucide:user" className="text-2xl text-gray-300 group-hover:text-gray-500 transition-colors"></iconify-icon>
            <span className="text-[10px] font-medium text-gray-400">Profil</span>
          </Link>
        </nav>
      </div>
    </>
  );
}

