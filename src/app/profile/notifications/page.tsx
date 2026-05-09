"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import * as notificationsService from "../../../services/notifications";
import { uiActions } from "../../../store/uiStore";
import type { NotificationItem, NotificationPrefs } from "../../../services/notifications";

const pageStyles = "\n        body {\n            font-family: 'Inter', sans-serif;\n            -webkit-font-smoothing: antialiased;\n            -moz-osx-font-smoothing: grayscale;\n        }\n        .no-scrollbar::-webkit-scrollbar {\n            display: none;\n        }\n        .no-scrollbar {\n            -ms-overflow-style: none;\n            scrollbar-width: none;\n        }\n        @view-transition { navigation: auto; }\n        ::view-transition-old(main-content) { animation: 0.25s ease-out both fade-out; }\n        ::view-transition-new(main-content) { animation: 0.25s ease-in 0.1s both fade-in; }\n        @keyframes fade-out { from { opacity: 1; } to { opacity: 0; } }\n        @keyframes fade-in { from { opacity: 0; } to { opacity: 1; } }\n        ::view-transition-old(main-header), ::view-transition-new(main-header),\n        ::view-transition-old(bottom-nav), ::view-transition-new(bottom-nav) {\n            animation: none;\n            mix-blend-mode: normal;\n        }\n    ";

const defaultPrefs: NotificationPrefs = {
  orderUpdates: true,
  deliveryTracking: true,
  promos: true,
  appNews: false,
  newsletter: false,
};

function formatDate(value: string) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  return date.toLocaleString("fr-FR", { day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit" });
}

export default function Page() {
  const [prefs, setPrefs] = useState<NotificationPrefs>(defaultPrefs);
  const [items, setItems] = useState<NotificationItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    let mounted = true;
    const load = async () => {
      try {
        setLoading(true);
        const [prefsData, notifications] = await Promise.all([
          notificationsService.fetchNotificationPrefs(),
          notificationsService.fetchNotifications(),
        ]);
        if (!mounted) return;
        setPrefs(prefsData);
        setItems(notifications);
      } catch {
        if (!mounted) return;
        setPrefs(defaultPrefs);
        setItems([]);
      } finally {
        if (!mounted) return;
        setLoading(false);
      }
    };
    void load();
    return () => {
      mounted = false;
    };
  }, []);

  const onToggle = (key: keyof NotificationPrefs, value: boolean) => {
    setPrefs((prev) => ({ ...prev, [key]: value }));
  };

  const onSave = async () => {
    try {
      setSaving(true);
      await notificationsService.updateNotificationPrefs(prefs);
      uiActions.showToast("Préférences enregistrées.", "success");
    } catch {
      uiActions.showToast("Impossible d'enregistrer les préférences.", "error");
    } finally {
      setSaving(false);
    }
  };

  return (
    <>
      <style dangerouslySetInnerHTML={{ __html: pageStyles }} />
      <div className="w-full min-h-screen bg-[#F9FAFB] flex flex-col">
        <header className="shrink-0 pt-14 px-5 pb-4 bg-white sticky top-0 z-30 border-b border-gray-100" style={{ viewTransitionName: "main-header" as never }}>
          <div className="flex items-center gap-4">
            <Link id="back-to-settings" href="/profile/settings" className="w-10 h-10 flex items-center justify-center rounded-full bg-gray-50 text-gray-900 active:scale-95 transition-transform">
              <iconify-icon icon="lucide:chevron-left" className="text-2xl"></iconify-icon>
            </Link>
            <h1 className="text-xl font-bold text-gray-900">Notifications</h1>
          </div>
        </header>

        <main className="flex-1 overflow-y-auto pb-32" style={{ viewTransitionName: "main-content" as never }}>
          <div className="px-5 mt-6">
            <div className="bg-orange-50 border border-orange-100 rounded-2xl p-4 flex gap-3">
              <iconify-icon icon="lucide:bell-ring" className="text-orange-500 text-xl shrink-0 mt-0.5"></iconify-icon>
              <p className="text-sm text-orange-800 leading-relaxed">
                Choisissez comment et quand vous souhaitez être informé de vos commandes et des meilleures offres.
              </p>
            </div>
          </div>

          <section className="mt-8 px-5">
            <h3 className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-4">Suivi de Commande</h3>
            <div className="bg-white rounded-3xl overflow-hidden border border-gray-100">
              <div className="p-4 flex items-center justify-between border-b border-gray-50">
                <div className="flex flex-col">
                  <span className="font-bold text-gray-900">Statut de commande</span>
                  <span className="text-xs text-gray-400">Préparation, expédition, livraison</span>
                </div>
                <input type="checkbox" checked={prefs.orderUpdates} onChange={(event) => onToggle("orderUpdates", event.target.checked)} className="w-11 h-6 accent-orange-500" />
              </div>
              <div className="p-4 flex items-center justify-between">
                <div className="flex flex-col">
                  <span className="font-bold text-gray-900">Localisation du livreur</span>
                  <span className="text-xs text-gray-400">Mises à jour en temps réel</span>
                </div>
                <input type="checkbox" checked={prefs.deliveryTracking} onChange={(event) => onToggle("deliveryTracking", event.target.checked)} className="w-11 h-6 accent-orange-500" />
              </div>
            </div>
          </section>

          <section className="mt-8 px-5">
            <h3 className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-4">Promotions & Offres</h3>
            <div className="bg-white rounded-3xl overflow-hidden border border-gray-100">
              <div className="p-4 flex items-center justify-between border-b border-gray-50">
                <div className="flex flex-col">
                  <span className="font-bold text-gray-900">Offres personnalisées</span>
                  <span className="text-xs text-gray-400">Réductions sur vos restaurants favoris</span>
                </div>
                <input type="checkbox" checked={prefs.promos} onChange={(event) => onToggle("promos", event.target.checked)} className="w-11 h-6 accent-orange-500" />
              </div>
              <div className="p-4 flex items-center justify-between border-b border-gray-50">
                <div className="flex flex-col">
                  <span className="font-bold text-gray-900">Nouveautés Miam-Yum</span>
                  <span className="text-xs text-gray-400">Nouveaux restaurants et fonctionnalités</span>
                </div>
                <input type="checkbox" checked={prefs.appNews} onChange={(event) => onToggle("appNews", event.target.checked)} className="w-11 h-6 accent-orange-500" />
              </div>
              <div className="p-4 flex items-center justify-between">
                <div className="flex flex-col">
                  <span className="font-bold text-gray-900">Newsletter hebdomadaire</span>
                  <span className="text-xs text-gray-400">Le meilleur de la food chaque dimanche</span>
                </div>
                <input type="checkbox" checked={prefs.newsletter} onChange={(event) => onToggle("newsletter", event.target.checked)} className="w-11 h-6 accent-orange-500" />
              </div>
            </div>
          </section>

          <section className="mt-8 px-5">
            <h3 className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-4">Dernières notifications</h3>
            <div className="grid grid-cols-1 gap-3">
              {loading ? (
                <div className="text-xs text-gray-400 font-medium py-6 text-center">Chargement...</div>
              ) : null}
              {!loading && items.length === 0 ? (
                <div className="bg-white rounded-2xl p-4 border border-gray-100 text-center text-xs text-gray-400">
                  Aucune notification pour le moment.
                </div>
              ) : null}
              {items.slice(0, 5).map((item) => (
                <div key={item.id} className="bg-white rounded-2xl p-4 border border-gray-100 flex items-start gap-4">
                  <div className="w-10 h-10 rounded-xl bg-blue-50 flex items-center justify-center text-blue-500">
                    <iconify-icon icon="lucide:bell" className="text-xl"></iconify-icon>
                  </div>
                  <div className="flex-1">
                    <span className="font-bold text-gray-900 block">{item.title}</span>
                    <span className="text-[10px] text-gray-400 block mt-1">{item.body ?? ""}</span>
                    <span className="text-[10px] text-gray-300 block mt-1">{formatDate(item.createdAt)}</span>
                  </div>
                </div>
              ))}
            </div>
          </section>

          <div className="px-5 mt-10 mb-10">
            <button onClick={() => void onSave()} disabled={saving} className="w-full bg-orange-500 hover:bg-orange-600 text-white font-bold py-4 rounded-2xl shadow-lg shadow-orange-100 active:scale-[0.98] transition-all disabled:opacity-70">
              {saving ? "Enregistrement..." : "Enregistrer les préférences"}
            </button>
          </div>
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
