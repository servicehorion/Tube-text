"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import * as privacyService from "../../../../services/privacy";
import { uiActions } from "../../../../store/uiStore";
import type { PrivacySettings } from "../../../../services/privacy";

const pageStyles =
  "\n        body {\n            font-family: 'Inter', sans-serif;\n            -webkit-font-smoothing: antialiased;\n            -moz-osx-font-smoothing: grayscale;\n            background-color: #f9fafb;\n        }\n        .no-scrollbar::-webkit-scrollbar { display: none; }\n        .no-scrollbar { -ms-overflow-style: none; scrollbar-width: none; }\n        @view-transition { navigation: auto; }\n        ::view-transition-old(main-content) { animation: 0.25s ease-out both fade-out; }\n        ::view-transition-new(main-content) { animation: 0.25s ease-in 0.1s both fade-in; }\n        @keyframes fade-out { from { opacity: 1; } to { opacity: 0; } }\n        @keyframes fade-in { from { opacity: 0; } to { opacity: 1; } }\n        ::view-transition-old(main-header), ::view-transition-new(main-header),\n        ::view-transition-old(bottom-nav), ::view-transition-new(bottom-nav) {\n            animation: none;\n            mix-blend-mode: normal;\n        }\n    ";

const defaultSettings: PrivacySettings = {
  personalization: true,
  analytics: true,
  marketing: false,
  visibility: "all",
};

function toVisibility(value: string): PrivacySettings["visibility"] {
  if (value === "friends") return "friends";
  if (value === "private") return "private";
  return "all";
}

export default function Page() {
  const router = useRouter();
  const [settings, setSettings] = useState<PrivacySettings>(defaultSettings);
  const [saving, setSaving] = useState(false);
  const [exporting, setExporting] = useState(false);

  useEffect(() => {
    let mounted = true;
    const load = async () => {
      try {
        const data = await privacyService.fetchPrivacySettings();
        if (!mounted) return;
        setSettings({
          personalization: Boolean(data.personalization),
          analytics: Boolean(data.analytics),
          marketing: Boolean(data.marketing),
          visibility: toVisibility(data.visibility),
        });
      } catch {
        if (!mounted) return;
        setSettings(defaultSettings);
      }
    };
    void load();
    return () => {
      mounted = false;
    };
  }, []);

  const onSave = async () => {
    try {
      setSaving(true);
      await privacyService.updatePrivacySettings(settings);
      uiActions.showToast("Paramètres enregistrés.", "success");
    } catch {
      uiActions.showToast("Impossible d'enregistrer.", "error");
    } finally {
      setSaving(false);
    }
  };

  const onClearHistory = async () => {
    try {
      await privacyService.clearHistory();
      uiActions.showToast("Historique supprimé.", "success");
    } catch {
      uiActions.showToast("Suppression impossible.", "error");
    }
  };

  const onDownloadData = async () => {
    try {
      setExporting(true);
      const payload = await privacyService.exportUserData();
      const blob = new Blob([JSON.stringify(payload, null, 2)], {
        type: "application/json",
      });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `miam-yum-data-${new Date().toISOString().slice(0, 10)}.json`;
      link.click();
      URL.revokeObjectURL(url);
      uiActions.showToast("Export termine.", "success");
    } catch {
      uiActions.showToast("Export impossible.", "error");
    } finally {
      setExporting(false);
    }
  };

  return (
    <>
      <style dangerouslySetInnerHTML={{ __html: pageStyles }} />
      <div id="privacy-settings-react-root" className="min-h-screen flex flex-col items-center justify-start bg-gray-50">
        <div className="w-full max-w-[1440px] h-screen flex flex-col relative overflow-hidden bg-gray-50 border-x border-gray-100 shadow-2xl">
          <header className="shrink-0 pt-14 px-8 pb-6 bg-white sticky top-0 z-40 shadow-sm shadow-gray-100" style={{ viewTransitionName: "main-header" as never }}>
            <div className="flex items-center gap-6">
              <Link id="back-to-settings" href="/profile/settings" className="w-12 h-12 flex items-center justify-center rounded-2xl bg-gray-100 text-gray-900 hover:bg-gray-200 transition-colors">
                <iconify-icon icon="lucide:chevron-left" className="text-2xl"></iconify-icon>
              </Link>
              <h1 className="text-2xl font-bold text-gray-900 tracking-tight">Confidentialité des données</h1>
            </div>
          </header>

          <main className="flex-1 overflow-y-auto pb-32" style={{ viewTransitionName: "main-content" as never }}>
            <div className="max-w-3xl mx-auto py-8">
              <section className="mb-8">
                <div className="px-8 mb-4 flex items-center gap-2">
                  <iconify-icon icon="lucide:share-2" className="text-orange-500 text-lg"></iconify-icon>
                  <h2 className="text-[12px] font-bold text-gray-400 uppercase tracking-widest">Partage de données</h2>
                </div>
                <div className="bg-white border-y border-gray-100">
                  <div className="flex items-center justify-between px-8 py-5 border-b border-gray-100">
                    <div className="flex flex-col">
                      <span className="font-semibold text-gray-900">Personnalisation</span>
                      <span className="text-sm text-gray-400">Afficher du contenu adapté à vos goûts</span>
                    </div>
                    <input type="checkbox" checked={settings.personalization} onChange={(event) => setSettings((prev) => ({ ...prev, personalization: event.target.checked }))} className="w-12 h-7 accent-orange-500" />
                  </div>
                  <div className="flex items-center justify-between px-8 py-5 border-b border-gray-100">
                    <div className="flex flex-col">
                      <span className="font-semibold text-gray-900">Analytics</span>
                      <span className="text-sm text-gray-400">Aidez-nous à améliorer l&apos;expérience globale</span>
                    </div>
                    <input type="checkbox" checked={settings.analytics} onChange={(event) => setSettings((prev) => ({ ...prev, analytics: event.target.checked }))} className="w-12 h-7 accent-orange-500" />
                  </div>
                  <div className="flex items-center justify-between px-8 py-5">
                    <div className="flex flex-col">
                      <span className="font-semibold text-gray-900">Marketing</span>
                      <span className="text-sm text-gray-400">Offres et promotions exclusives par email</span>
                    </div>
                    <input type="checkbox" checked={settings.marketing} onChange={(event) => setSettings((prev) => ({ ...prev, marketing: event.target.checked }))} className="w-12 h-7 accent-orange-500" />
                  </div>
                </div>
              </section>

              <section className="mb-8">
                <div className="px-8 mb-4 flex items-center gap-2">
                  <iconify-icon icon="lucide:eye" className="text-orange-500 text-lg"></iconify-icon>
                  <h2 className="text-[12px] font-bold text-gray-400 uppercase tracking-widest">Visibilité du profil</h2>
                </div>
                <div className="bg-white border-y border-gray-100">
                  <label className="flex items-center justify-between px-8 py-5 border-b border-gray-100 cursor-pointer">
                    <span className="font-semibold text-gray-900">Visible par tous</span>
                    <input type="radio" name="visibility" value="all" checked={settings.visibility === "all"} onChange={(event) => setSettings((prev) => ({ ...prev, visibility: event.target.value as PrivacySettings["visibility"] }))} className="w-6 h-6 text-orange-500 bg-gray-100 border-gray-300 focus:ring-orange-500" />
                  </label>
                  <label className="flex items-center justify-between px-8 py-5 border-b border-gray-100 cursor-pointer">
                    <span className="font-semibold text-gray-900">Visible par amis</span>
                    <input type="radio" name="visibility" value="friends" checked={settings.visibility === "friends"} onChange={(event) => setSettings((prev) => ({ ...prev, visibility: event.target.value as PrivacySettings["visibility"] }))} className="w-6 h-6 text-orange-500 bg-gray-100 border-gray-300 focus:ring-orange-500" />
                  </label>
                  <label className="flex items-center justify-between px-8 py-5 cursor-pointer">
                    <span className="font-semibold text-gray-900">Privé</span>
                    <input type="radio" name="visibility" value="private" checked={settings.visibility === "private"} onChange={(event) => setSettings((prev) => ({ ...prev, visibility: event.target.value as PrivacySettings["visibility"] }))} className="w-6 h-6 text-orange-500 bg-gray-100 border-gray-300 focus:ring-orange-500" />
                  </label>
                </div>
              </section>

              <section className="mb-8">
                <div className="px-8 mb-4 flex items-center gap-2">
                  <iconify-icon icon="lucide:database" className="text-orange-500 text-lg"></iconify-icon>
                  <h2 className="text-[12px] font-bold text-gray-400 uppercase tracking-widest">Historique et données</h2>
                </div>
                <div className="bg-white border-y border-gray-100">
                  <button type="button" onClick={() => void onDownloadData()} className="w-full flex items-center justify-between px-8 py-5 border-b border-gray-100 hover:bg-gray-50 transition-colors">
                    <span className="font-medium text-gray-700">{exporting ? "Export en cours..." : "Télécharger mes données"}</span>
                    <iconify-icon icon="lucide:download" className="text-gray-400"></iconify-icon>
                  </button>
                  <button type="button" onClick={() => void onClearHistory()} className="w-full flex items-center justify-between px-8 py-5 border-b border-gray-100 hover:bg-gray-50 transition-colors">
                    <span className="font-medium text-gray-700">Supprimer l&apos;historique</span>
                    <iconify-icon icon="lucide:trash-2" className="text-gray-400"></iconify-icon>
                  </button>
                  <button type="button" onClick={() => router.push("/support")} className="w-full flex items-center justify-between px-8 py-5 hover:bg-rose-50 transition-colors">
                    <span className="font-semibold text-rose-600">Supprimer mon compte</span>
                    <iconify-icon icon="lucide:alert-circle" className="text-rose-400"></iconify-icon>
                  </button>
                </div>
              </section>

              <section className="mb-12">
                <div className="px-8 mb-4 flex items-center gap-2">
                  <iconify-icon icon="lucide:file-text" className="text-orange-500 text-lg"></iconify-icon>
                  <h2 className="text-[12px] font-bold text-gray-400 uppercase tracking-widest">Documents légaux</h2>
                </div>
                <div className="bg-white border-y border-gray-100">
                  <a id="legal-terms" href="#terms" className="flex items-center justify-between px-8 py-5 border-b border-gray-100 hover:bg-gray-50 transition-colors">
                    <span className="font-medium text-gray-700">Conditions d&apos;utilisation</span>
                    <iconify-icon icon="lucide:chevron-right" className="text-gray-400"></iconify-icon>
                  </a>
                  <a id="legal-privacy" href="#policy" className="flex items-center justify-between px-8 py-5 border-b border-gray-100 hover:bg-gray-50 transition-colors">
                    <span className="font-medium text-gray-700">Politique de confidentialité</span>
                    <iconify-icon icon="lucide:chevron-right" className="text-gray-400"></iconify-icon>
                  </a>
                  <a id="legal-cookies" href="#cookies" className="flex items-center justify-between px-8 py-5 hover:bg-gray-50 transition-colors">
                    <span className="font-medium text-gray-700">Politique de cookies</span>
                    <iconify-icon icon="lucide:chevron-right" className="text-gray-400"></iconify-icon>
                  </a>
                </div>
              </section>

              <section className="px-8">
                <button onClick={() => void onSave()} disabled={saving} className="w-full bg-orange-500 text-white py-4 rounded-2xl font-bold shadow-lg shadow-orange-100 disabled:opacity-70">
                  {saving ? "Enregistrement..." : "Enregistrer"}
                </button>
              </section>
            </div>
          </main>
        </div>
      </div>
    </>
  );
}
