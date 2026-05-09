"use client";

import Link from "next/link";
import { useEffect, useState, useSyncExternalStore } from "react";
import * as userService from "../../../../services/user";
import { uiActions } from "../../../../store/uiStore";
import { userActions, userStore } from "../../../../store/userStore";

const pageStyles =
  "\n        body {\n            font-family: 'Inter', sans-serif;\n            -webkit-font-smoothing: antialiased;\n            -moz-osx-font-smoothing: grayscale;\n        }\n        .no-scrollbar::-webkit-scrollbar { display: none; }\n        .no-scrollbar { -ms-overflow-style: none; scrollbar-width: none; }\n        @view-transition {\n            navigation: auto;\n        }\n        ::view-transition-old(main-content) {\n            animation: 0.25s ease-out both fade-out;\n        }\n        ::view-transition-new(main-content) {\n            animation: 0.25s ease-in 0.1s both fade-in;\n        }\n        @keyframes fade-out { from { opacity: 1; } to { opacity: 0; } }\n        @keyframes fade-in { from { opacity: 0; } to { opacity: 1; } }\n        ::view-transition-old(main-header), ::view-transition-new(main-header),\n        ::view-transition-old(bottom-nav), ::view-transition-new(bottom-nav) {\n            animation: none;\n            mix-blend-mode: normal;\n        }\n    ";

const languages = [
  { code: "fr", label: "Français (FR)", icon: "twemoji:flag-france", subtitle: "Langue par défaut de l'application" },
  { code: "en", label: "English (EN)", icon: "twemoji:flag-united-kingdom", subtitle: "Global language for everyone" },
  { code: "es", label: "Español (ES)", icon: "twemoji:flag-spain", subtitle: "Idioma oficial de España" },
  { code: "de", label: "Deutsch (DE)", icon: "twemoji:flag-germany", subtitle: "Amtssprache in Deutschland" },
  { code: "it", label: "Italiano (IT)", icon: "twemoji:flag-italy", subtitle: "Lingua ufficiale in Italia" },
];

export default function Page() {
  const { preferences } = useSyncExternalStore(userStore.subscribe, userStore.getState, userStore.getState);
  const [selectedLanguage, setSelectedLanguage] = useState("fr");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    void userActions.hydrate();
  }, []);

  useEffect(() => {
    setSelectedLanguage(preferences?.language ?? "fr");
  }, [preferences?.language]);

  const onSave = async () => {
    try {
      setSaving(true);
      await userService.updatePreferences({
        language: selectedLanguage,
        theme: preferences?.theme ?? "light",
        pushNotifications: preferences?.pushNotifications ?? true,
        marketingOptIn: preferences?.marketingOptIn ?? false,
      });
      await userActions.hydrate();
      uiActions.showToast("Langue mise à jour.", "success");
    } catch {
      uiActions.showToast("Impossible de sauvegarder la langue.", "error");
    } finally {
      setSaving(false);
    }
  };

  return (
    <>
      <style dangerouslySetInnerHTML={{ __html: pageStyles }} />
      <div id="settings-language-react-root" className="w-full min-h-screen bg-gray-50 flex flex-col">
        <header className="shrink-0 pt-14 px-5 pb-4 bg-white sticky top-0 z-30 shadow-sm shadow-gray-100" style={{ viewTransitionName: "main-header" as never }}>
          <div className="flex items-center gap-4">
            <Link id="back-to-settings" href="/profile/settings" className="w-10 h-10 flex items-center justify-center rounded-xl bg-gray-100 text-gray-900 hover:bg-gray-200 transition-colors">
              <iconify-icon icon="lucide:chevron-left" className="text-2xl"></iconify-icon>
            </Link>
            <h1 className="text-xl font-bold text-gray-900">Langue</h1>
          </div>
        </header>

        <main className="flex-1 overflow-y-auto pb-32" style={{ viewTransitionName: "main-content" as never }}>
          <section className="mt-6">
            <div className="px-5 mb-3">
              <h2 className="text-[11px] font-bold text-gray-400 uppercase tracking-widest">Sélectionnez votre langue</h2>
            </div>

            <div className="bg-white border-y border-gray-100">
              {languages.map((language, index) => (
                <label
                  key={language.code}
                  className={`flex items-center justify-between px-5 py-4 cursor-pointer hover:bg-gray-50 transition-colors group ${
                    index < languages.length - 1 ? "border-b border-gray-100" : ""
                  }`}
                >
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-2xl bg-gray-50 flex items-center justify-center text-3xl shadow-sm group-hover:scale-110 transition-transform">
                      <iconify-icon icon={language.icon}></iconify-icon>
                    </div>
                    <div className="flex flex-col">
                      <span className={`font-semibold ${selectedLanguage === language.code ? "text-gray-900" : "text-gray-700"}`}>
                        {language.label}
                      </span>
                      <span className="text-xs text-gray-400">{language.subtitle}</span>
                    </div>
                  </div>
                  <input
                    type="radio"
                    name="language"
                    value={language.code}
                    checked={selectedLanguage === language.code}
                    onChange={(event) => setSelectedLanguage(event.target.value)}
                    className="w-5 h-5 accent-orange-500"
                  />
                </label>
              ))}
            </div>
          </section>

          <section className="px-5 mt-8">
            <button
              type="button"
              onClick={() => void onSave()}
              disabled={saving}
              className="w-full bg-orange-500 text-white py-4 rounded-2xl font-bold shadow-lg shadow-orange-100 disabled:opacity-70"
            >
              {saving ? "Enregistrement..." : "Enregistrer"}
            </button>
          </section>
        </main>
      </div>
    </>
  );
}
