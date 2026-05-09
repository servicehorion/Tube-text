"use client";

import Link from "next/link";
import { useEffect, useState, useSyncExternalStore } from "react";
import { authActions } from "../../../store/authStore";
import { uiActions } from "../../../store/uiStore";
import { userActions, userStore } from "../../../store/userStore";
import * as userService from "../../../services/user";

const pageStyles =
  "\n        body {\n            font-family: 'Inter', sans-serif;\n            -webkit-font-smoothing: antialiased;\n            -moz-osx-font-smoothing: grayscale;\n        }\n        .no-scrollbar::-webkit-scrollbar { display: none; }\n        .no-scrollbar { -ms-overflow-style: none; scrollbar-width: none; }\n        @view-transition { navigation: auto; }\n        ::view-transition-old(main-content) { animation: 0.25s ease-out both fade-out; }\n        ::view-transition-new(main-content) { animation: 0.25s ease-in 0.1s both fade-in; }\n        @keyframes fade-out { from { opacity: 1; } to { opacity: 0; } }\n        @keyframes fade-in { from { opacity: 0; } to { opacity: 1; } }\n        ::view-transition-old(main-header), ::view-transition-new(main-header),\n        ::view-transition-old(bottom-nav), ::view-transition-new(bottom-nav) {\n            animation: none;\n            mix-blend-mode: normal;\n        }\n    ";

export default function Page() {
  const { preferences } = useSyncExternalStore(userStore.subscribe, userStore.getState, userStore.getState);
  const [darkMode, setDarkMode] = useState(false);

  useEffect(() => {
    void userActions.hydrate();
  }, []);

  useEffect(() => {
    setDarkMode(preferences?.theme === "dark");
  }, [preferences?.theme]);

  const onToggleTheme = async (value: boolean) => {
    setDarkMode(value);
    try {
      await userService.updatePreferences({
        language: preferences?.language ?? "fr",
        marketingOptIn: preferences?.marketingOptIn ?? false,
        pushNotifications: preferences?.pushNotifications ?? true,
        theme: value ? "dark" : "light",
      });
      await userActions.hydrate();
    } catch {
      uiActions.showToast("Impossible de sauvegarder le thème.", "error");
    }
  };

  const onLogout = async () => {
    try {
      await authActions.logout();
    } catch {
      // noop
    }
    uiActions.showToast("Déconnexion réussie.", "success");
  };

  return (
    <>
      <style dangerouslySetInnerHTML={{ __html: pageStyles }} />
      <div id="profile-settings-react-root" className="w-full h-screen flex flex-col bg-gray-50">
        <header className="shrink-0 pt-14 px-5 pb-4 bg-white sticky top-0 z-30 shadow-sm shadow-gray-100" style={{ viewTransitionName: "main-header" as never }}>
          <div className="flex items-center gap-4">
            <Link id="back-to-profile" href="/profile" className="w-10 h-10 flex items-center justify-center rounded-xl bg-gray-100 text-gray-900">
              <iconify-icon icon="lucide:chevron-left" className="text-2xl"></iconify-icon>
            </Link>
            <h1 className="text-xl font-bold text-gray-900">Paramètres</h1>
          </div>
        </header>

        <main className="flex-1 overflow-y-auto pb-24" style={{ viewTransitionName: "main-content" as never }}>
          <section className="mt-6">
            <div className="px-5 mb-3">
              <h2 className="text-[11px] font-bold text-gray-400 uppercase tracking-widest">Préférences de l&apos;application</h2>
            </div>
            <div className="bg-white border-y border-gray-100">
              <Link id="settings-language-link" href="/profile/settings/language" className="flex items-center justify-between px-5 py-4 border-b border-gray-100">
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 rounded-xl bg-orange-50 flex items-center justify-center text-orange-500">
                    <iconify-icon icon="lucide:languages" className="text-xl"></iconify-icon>
                  </div>
                  <span className="font-medium text-gray-700">Langue</span>
                </div>
                <div className="flex items-center gap-1 text-orange-500 font-bold text-sm">
                  <span>{preferences?.language?.toUpperCase() ?? "FR"}</span>
                  <iconify-icon icon="lucide:chevron-right" className="text-gray-400"></iconify-icon>
                </div>
              </Link>

              <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100">
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 rounded-xl bg-amber-50 flex items-center justify-center text-amber-500">
                    <iconify-icon icon="lucide:moon" className="text-xl"></iconify-icon>
                  </div>
                  <span className="font-medium text-gray-700">Mode Sombre</span>
                </div>
                <input type="checkbox" checked={darkMode} onChange={(event) => void onToggleTheme(event.target.checked)} className="w-11 h-6 accent-orange-500" />
              </div>

              <Link id="settings-notifications-link" href="/profile/notifications" className="flex items-center justify-between px-5 py-4">
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 rounded-xl bg-blue-50 flex items-center justify-center text-blue-500">
                    <iconify-icon icon="lucide:bell" className="text-xl"></iconify-icon>
                  </div>
                  <span className="font-medium text-gray-700">Notifications</span>
                </div>
                <iconify-icon icon="lucide:chevron-right" className="text-gray-400"></iconify-icon>
              </Link>
            </div>
          </section>

          <section className="mt-8">
            <div className="px-5 mb-3">
              <h2 className="text-[11px] font-bold text-gray-400 uppercase tracking-widest">Sécurité & Confidentialité</h2>
            </div>
            <div className="bg-white border-y border-gray-100">
              <Link id="security-password-link" href="/profile/settings/password" className="flex items-center justify-between px-5 py-4 border-b border-gray-100">
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 rounded-xl bg-purple-50 flex items-center justify-center text-purple-500">
                    <iconify-icon icon="lucide:lock" className="text-xl"></iconify-icon>
                  </div>
                  <span className="font-medium text-gray-700">Mot de passe</span>
                </div>
                <iconify-icon icon="lucide:chevron-right" className="text-gray-400"></iconify-icon>
              </Link>

              <Link id="privacy-settings-link" href="/profile/settings/privacy" className="flex items-center justify-between px-5 py-4">
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 rounded-xl bg-teal-50 flex items-center justify-center text-teal-500">
                    <iconify-icon icon="lucide:shield-check" className="text-xl"></iconify-icon>
                  </div>
                  <span className="font-medium text-gray-700">Confidentialité des données</span>
                </div>
                <iconify-icon icon="lucide:chevron-right" className="text-gray-400"></iconify-icon>
              </Link>
            </div>
          </section>

          <section className="mt-8">
            <div className="px-5 mb-3">
              <h2 className="text-[11px] font-bold text-gray-400 uppercase tracking-widest">Informations du compte</h2>
            </div>
            <div className="bg-white border-y border-gray-100">
              <Link id="settings-addresses-link" href="/profile/addresses" className="flex items-center justify-between px-5 py-4 border-b border-gray-100">
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 rounded-xl bg-rose-50 flex items-center justify-center text-rose-500">
                    <iconify-icon icon="lucide:map-pin" className="text-xl"></iconify-icon>
                  </div>
                  <span className="font-medium text-gray-700">Adresses enregistrées</span>
                </div>
                <iconify-icon icon="lucide:chevron-right" className="text-gray-400"></iconify-icon>
              </Link>

              <Link id="settings-payments-link" href="/profile/payment-methods" className="flex items-center justify-between px-5 py-4">
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 rounded-xl bg-emerald-50 flex items-center justify-center text-emerald-500">
                    <iconify-icon icon="lucide:credit-card" className="text-xl"></iconify-icon>
                  </div>
                  <span className="font-medium text-gray-700">Méthodes de paiement</span>
                </div>
                <iconify-icon icon="lucide:chevron-right" className="text-gray-400"></iconify-icon>
              </Link>
            </div>
          </section>

          <section className="mt-8">
            <div className="px-5 mb-3">
              <h2 className="text-[11px] font-bold text-gray-400 uppercase tracking-widest">A propos</h2>
            </div>
            <div className="bg-white border-y border-gray-100">
              <Link id="settings-support-link" href="/support" className="flex items-center justify-between px-5 py-4 border-b border-gray-100">
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 rounded-xl bg-gray-50 flex items-center justify-center text-gray-500">
                    <iconify-icon icon="lucide:help-circle" className="text-xl"></iconify-icon>
                  </div>
                  <span className="font-medium text-gray-700">Support client</span>
                </div>
                <iconify-icon icon="lucide:chevron-right" className="text-gray-400"></iconify-icon>
              </Link>
              <div className="px-5 py-4">
                <div className="flex items-center justify-between mb-1">
                  <span className="text-sm text-gray-500">Version de l&apos;application</span>
                  <span className="text-sm font-bold text-gray-900">2.4.0 (120)</span>
                </div>
              </div>
            </div>
          </section>

          <section className="mt-8 px-5">
            <button onClick={() => void onLogout()} className="w-full py-4 bg-rose-50 text-rose-600 rounded-2xl font-bold flex items-center justify-center gap-2">
              <iconify-icon icon="lucide:log-out"></iconify-icon>
              Déconnexion
            </button>
            <p className="text-center text-[10px] text-gray-400 mt-6 pb-4">Miam-Yum © 2024. Tous droits réservés.</p>
          </section>
        </main>

        <nav className="shrink-0 fixed bottom-0 w-full bg-white border-t border-gray-100 px-6 pt-3 pb-[34px] z-50 flex justify-between items-center" style={{ viewTransitionName: "bottom-nav" as never }}>
          <Link id="nav-home" href="/" className="flex flex-col items-center gap-1 group">
            <iconify-icon icon="lucide:home" className="text-2xl text-gray-300 group-hover:text-gray-500 transition-colors"></iconify-icon>
            <span className="text-[10px] font-medium text-gray-400">Accueil</span>
          </Link>
          <Link id="nav-search" href="/explore" className="flex flex-col items-center gap-1 group">
            <iconify-icon icon="lucide:search" className="text-2xl text-gray-300 group-hover:text-gray-500 transition-colors"></iconify-icon>
            <span className="text-[10px] font-medium text-gray-400">Explorer</span>
          </Link>
          <Link id="nav-orders" href="/orders" className="flex flex-col items-center gap-1 group">
            <iconify-icon icon="lucide:shopping-bag" className="text-2xl text-gray-300 group-hover:text-gray-500 transition-colors"></iconify-icon>
            <span className="text-[10px] font-medium text-gray-400">Commandes</span>
          </Link>
          <Link id="nav-wallet" href="/profile/wallet" className="flex flex-col items-center gap-1 group">
            <iconify-icon icon="lucide:wallet" className="text-2xl text-gray-300 group-hover:text-gray-500 transition-colors"></iconify-icon>
            <span className="text-[10px] font-medium text-gray-400">Portefeuille</span>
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
