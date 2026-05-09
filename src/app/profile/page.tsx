"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState, useSyncExternalStore } from "react";
import { authActions } from "../../store/authStore";
import { uiActions } from "../../store/uiStore";
import { userActions, userStore } from "../../store/userStore";

const pageStyles = `
        body {
            font-family: 'Inter', sans-serif;
            -webkit-font-smoothing: antialiased;
            -moz-osx-font-smoothing: grayscale;
        }
        .no-scrollbar::-webkit-scrollbar { display: none; }
        .no-scrollbar { -ms-overflow-style: none; scrollbar-width: none; }
        @view-transition { navigation: auto; }
        ::view-transition-old(main-content) { animation: 0.25s ease-out both fade-out; }
        ::view-transition-new(main-content) { animation: 0.25s ease-in 0.1s both fade-in; }
        @keyframes fade-out { from { opacity: 1; } to { opacity: 0; } }
        @keyframes fade-in { from { opacity: 0; } to { opacity: 1; } }
        ::view-transition-old(main-header), ::view-transition-new(main-header),
        ::view-transition-old(bottom-nav), ::view-transition-new(bottom-nav) {
            animation: none;
            mix-blend-mode: normal;
        }
    `;

export default function Page() {
  const router = useRouter();
  const { profile } = useSyncExternalStore(userStore.subscribe, userStore.getState, userStore.getState);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;
    const load = async () => {
      try {
        await userActions.hydrate();
      } finally {
        if (mounted) setLoading(false);
      }
    };
    void load();
    return () => {
      mounted = false;
    };
  }, []);

  const contactLine = useMemo(() => {
    const contact = [profile?.email, profile?.phone].filter(Boolean);
    return contact.length ? contact.join(" • ") : "Email non renseigné";
  }, [profile?.email, profile?.phone]);

  const onLogout = async () => {
    try {
      await authActions.logout();
    } catch {
      // ignore and force redirect
    }
    uiActions.showToast("Déconnexion réussie.", "success");
    router.push("/auth/login");
  };

  return (
    <>
      <style dangerouslySetInnerHTML={{ __html: pageStyles }} />
      <div className="w-full h-screen bg-[#fcfcfc] flex flex-col">
        <header
          className="shrink-0 pt-14 px-5 pb-4 bg-white sticky top-0 z-30 border-b border-gray-50 flex items-center justify-between"
          style={{ viewTransitionName: "main-header" as never }}
        >
          <Link
            id="header-back-link"
            href="/"
            className="w-10 h-10 rounded-full bg-gray-50 flex items-center justify-center border border-gray-100"
          >
            <iconify-icon icon="lucide:chevron-left" className="text-gray-900 text-xl"></iconify-icon>
          </Link>
          <div className="flex flex-col items-center">
            <img
              src="/assets/external/logo_Miam-Yum_6_orange-removebg-preview-80e25c0838.png"
              alt="Miam-Yum Logo"
              className="h-10 object-contain mb-0.5"
            />
            <span className="text-[10px] font-bold text-gray-400 uppercase tracking-tighter">
              Mon Profil
            </span>
          </div>
          <div className="w-10 h-10"></div>
        </header>

        <main
          className="flex-1 overflow-y-auto pb-[110px]"
          style={{ viewTransitionName: "main-content" as never }}
        >
          <section className="px-5 mt-8 flex flex-col items-center">
            <div className="relative">
              <div className="w-32 h-32 rounded-full border-4 border-white shadow-xl overflow-hidden bg-amber-50">
                {profile?.avatarUrl ? (
                  <img
                    src={profile.avatarUrl}
                    alt={profile.fullName || "Profil"}
                    className="w-full h-full object-cover"
                  />
                ) : null}
              </div>
              <Link
                id="profile-edit-btn"
                href="/profile/edit"
                className="absolute bottom-0 right-1 w-9 h-9 bg-orange-500 rounded-full border-2 border-white flex items-center justify-center text-white shadow-lg active:scale-90 transition-transform"
              >
                <iconify-icon icon="lucide:camera" className="text-lg"></iconify-icon>
              </Link>
            </div>
            <h2 className="mt-4 text-2xl font-black text-gray-900">
              {loading ? "Chargement..." : profile?.fullName || "Utilisateur"}
            </h2>
            <p className="text-sm text-gray-400 font-medium">{contactLine}</p>
          </section>

          <section className="px-5 mt-8">
            <div className="bg-gradient-to-br from-[#fde68a] via-[#f59e0b] to-[#f97316] rounded-[2.5rem] p-6 shadow-lg shadow-orange-100 text-white">
              <div className="flex justify-between items-start mb-6">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 bg-white/20 rounded-2xl flex items-center justify-center">
                    <iconify-icon icon="lucide:crown" className="text-2xl text-white"></iconify-icon>
                  </div>
                  <div>
                    <p className="text-xs font-bold text-white/80 uppercase tracking-widest">
                      Statut fidelite
                    </p>
                    <h3 className="text-xl font-black">GOURMET</h3>
                  </div>
                </div>
                <div className="text-right">
                  <span className="text-2xl font-black">1,250</span>
                  <p className="text-[10px] font-bold uppercase text-white/80">Points Miam</p>
                </div>
              </div>
              <div className="space-y-2">
                <div className="flex justify-between text-[10px] font-bold">
                  <span>EPICURIEN (750)</span>
                  <span>LEGENDE (2,000)</span>
                </div>
                <div className="h-2.5 w-full bg-white/30 rounded-full overflow-hidden">
                  <div className="h-full bg-white rounded-full" style={{ width: "62.5%" }}></div>
                </div>
                <p className="text-[10px] font-medium text-white/90 text-center italic">
                  Plus que 750 points pour devenir une Legende !
                </p>
              </div>
            </div>
          </section>

          <section className="px-5 mt-8">
            <div className="grid grid-cols-3 gap-4">
              <Link
                href="/orders"
                className="flex flex-col items-center gap-3 bg-white p-4 rounded-3xl border border-gray-100 shadow-sm active:scale-95 transition-transform"
              >
                <div className="w-12 h-12 rounded-2xl bg-blue-50 flex items-center justify-center text-blue-500">
                  <iconify-icon icon="lucide:shopping-bag" className="text-2xl"></iconify-icon>
                </div>
                <span className="text-[10px] font-extrabold text-gray-700 uppercase">Commandes</span>
              </Link>
              <Link
                href="/profile/wallet"
                className="flex flex-col items-center gap-3 bg-white p-4 rounded-3xl border border-gray-100 shadow-sm active:scale-95 transition-transform"
              >
                <div className="w-12 h-12 rounded-2xl bg-orange-50 flex items-center justify-center text-orange-500">
                  <iconify-icon icon="lucide:wallet" className="text-2xl"></iconify-icon>
                </div>
                <span className="text-[10px] font-extrabold text-gray-700 uppercase">Wallet</span>
              </Link>
              <Link
                href="/support"
                className="flex flex-col items-center gap-3 bg-white p-4 rounded-3xl border border-gray-100 shadow-sm active:scale-95 transition-transform"
              >
                <div className="w-12 h-12 rounded-2xl bg-green-50 flex items-center justify-center text-green-500">
                  <iconify-icon icon="lucide:help-circle" className="text-2xl"></iconify-icon>
                </div>
                <span className="text-[10px] font-extrabold text-gray-700 uppercase">Aide</span>
              </Link>
            </div>
          </section>

          <section className="px-5 mt-8">
            <h3 className="text-xs font-bold text-gray-400 uppercase tracking-widest px-2 mb-4">
              Preferences
            </h3>
            <div className="bg-white rounded-[2.5rem] overflow-hidden border border-gray-100 shadow-sm">
              <Link
                href="/profile/notifications"
                className="flex items-center gap-4 p-5 hover:bg-gray-50 transition-colors border-b border-gray-50"
              >
                <div className="w-11 h-11 rounded-2xl bg-blue-50 text-blue-500 flex items-center justify-center">
                  <iconify-icon icon="lucide:bell" className="text-xl"></iconify-icon>
                </div>
                <div className="flex-1">
                  <p className="text-sm font-bold text-gray-900">Notifications</p>
                  <p className="text-[10px] text-gray-400 font-medium">Parametres d&apos;alertes et promos</p>
                </div>
                <iconify-icon icon="lucide:chevron-right" className="text-gray-300 text-xl"></iconify-icon>
              </Link>
              <Link
                href="/profile/settings"
                className="flex items-center gap-4 p-5 hover:bg-gray-50 transition-colors border-b border-gray-50"
              >
                <div className="w-11 h-11 rounded-2xl bg-gray-100 text-gray-500 flex items-center justify-center">
                  <iconify-icon icon="lucide:settings" className="text-xl"></iconify-icon>
                </div>
                <div className="flex-1">
                  <p className="text-sm font-bold text-gray-900">Parametres de l&apos;app</p>
                  <p className="text-[10px] text-gray-400 font-medium">
                    Langue, Securite et Theme
                  </p>
                </div>
                <iconify-icon icon="lucide:chevron-right" className="text-gray-300 text-xl"></iconify-icon>
              </Link>
              <Link
                href="/profile/addresses"
                className="flex items-center gap-4 p-5 hover:bg-gray-50 transition-colors border-b border-gray-50"
              >
                <div className="w-11 h-11 rounded-2xl bg-orange-50 text-orange-500 flex items-center justify-center">
                  <iconify-icon icon="lucide:map-pin" className="text-xl"></iconify-icon>
                </div>
                <div className="flex-1">
                  <p className="text-sm font-bold text-gray-900">Carnet d&apos;adresses</p>
                  <p className="text-[10px] text-gray-400 font-medium">
                    Gerer vos lieux de livraison
                  </p>
                </div>
                <iconify-icon icon="lucide:chevron-right" className="text-gray-300 text-xl"></iconify-icon>
              </Link>
              <Link
                href="/support"
                className="flex items-center gap-4 p-5 hover:bg-gray-50 transition-colors"
              >
                <div className="w-11 h-11 rounded-2xl bg-green-50 text-green-500 flex items-center justify-center">
                  <iconify-icon icon="lucide:shield-check" className="text-xl"></iconify-icon>
                </div>
                <div className="flex-1">
                  <p className="text-sm font-bold text-gray-900">Support et Confidentialite</p>
                  <p className="text-[10px] text-gray-400 font-medium">Aide, Conditions et Donnees</p>
                </div>
                <iconify-icon icon="lucide:chevron-right" className="text-gray-300 text-xl"></iconify-icon>
              </Link>
            </div>
          </section>

          <section className="px-5 mt-10">
            <button
              type="button"
              onClick={() => void onLogout()}
              className="w-full flex items-center justify-center gap-3 py-5 rounded-[2rem] bg-pink-50 border border-pink-100 text-red-600 font-black text-sm hover:bg-pink-100 transition-colors shadow-sm"
            >
              <iconify-icon icon="lucide:log-out" className="text-xl"></iconify-icon>
              DECONNEXION
            </button>
            <div className="mt-8 flex flex-col items-center opacity-20 grayscale">
              <img
                src="/assets/external/logo_Miam-Yum_7-ffb0af3128.png"
                alt="Logo Footer"
                className="h-6"
              />
              <p className="text-[10px] font-bold mt-2 uppercase tracking-tighter">
                Version 2.4.0 Build 501
              </p>
            </div>
          </section>
        </main>

        <nav
          className="shrink-0 fixed bottom-0 w-full bg-white border-t border-gray-100 px-6 pt-3 pb-[34px] z-50 flex justify-between items-center"
          style={{ viewTransitionName: "bottom-nav" as never }}
        >
          <Link id="nav-home" href="/" className="flex flex-col items-center gap-1 group">
            <iconify-icon
              icon="lucide:home"
              className="text-2xl text-gray-300 group-hover:text-gray-500 transition-colors"
            ></iconify-icon>
            <span className="text-[10px] font-medium text-gray-400">Accueil</span>
          </Link>
          <Link id="nav-search" href="/explore" className="flex flex-col items-center gap-1 group">
            <iconify-icon
              icon="lucide:search"
              className="text-2xl text-gray-300 group-hover:text-gray-500 transition-colors"
            ></iconify-icon>
            <span className="text-[10px] font-medium text-gray-400">Explorer</span>
          </Link>
          <Link id="nav-orders" href="/orders" className="flex flex-col items-center gap-1 group">
            <iconify-icon
              icon="lucide:shopping-bag"
              className="text-2xl text-gray-300 group-hover:text-gray-500 transition-colors"
            ></iconify-icon>
            <span className="text-[10px] font-medium text-gray-400">Commandes</span>
          </Link>
          <Link
            id="nav-wallet"
            href="/profile/wallet"
            className="flex flex-col items-center gap-1 group"
          >
            <iconify-icon
              icon="lucide:wallet"
              className="text-2xl text-gray-300 group-hover:text-gray-500 transition-colors"
            ></iconify-icon>
            <span className="text-[10px] font-medium text-gray-400">Wallet</span>
          </Link>
          <Link id="nav-profile" href="/profile" className="flex flex-col items-center gap-1 group">
            <iconify-icon icon="lucide:user" className="text-2xl text-orange-500"></iconify-icon>
            <span className="text-[10px] font-bold text-orange-500">Profil</span>
          </Link>
        </nav>
      </div>
    </>
  );
}
