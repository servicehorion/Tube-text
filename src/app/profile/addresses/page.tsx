"use client";

import Link from "next/link";
import { useEffect, useState, useSyncExternalStore } from "react";
import * as userService from "../../../services/user";
import { uiActions } from "../../../store/uiStore";
import { userActions, userStore } from "../../../store/userStore";

const pageStyles = `body {
  font-family: 'Inter', sans-serif;
  -webkit-font-smoothing: antialiased;
}
@view-transition { navigation: auto; }
::view-transition-old(main-content) { animation: 0.25s ease-out both fade-out; }
::view-transition-new(main-content) { animation: 0.25s ease-in 0.1s both fade-in; }
@keyframes fade-out { from { opacity: 1; } to { opacity: 0; } }
@keyframes fade-in { from { opacity: 0; } to { opacity: 1; } }
::view-transition-old(main-header), ::view-transition-new(main-header),
::view-transition-old(bottom-nav), ::view-transition-new(bottom-nav) {
  animation: none;
  mix-blend-mode: normal;
}`;

type DraftAddress = {
  label: string;
  line1: string;
  city: string;
  country: string;
};

const initialDraft: DraftAddress = {
  label: "",
  line1: "",
  city: "",
  country: "CG",
};

export default function Page() {
  const { addresses } = useSyncExternalStore(userStore.subscribe, userStore.getState, userStore.getState);
  const [showForm, setShowForm] = useState(false);
  const [draft, setDraft] = useState<DraftAddress>(initialDraft);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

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

  const onCreate = async () => {
    if (!draft.line1.trim() || !draft.city.trim()) {
      uiActions.showToast("Adresse incomplète.", "error");
      return;
    }
    try {
      setSaving(true);
      await userService.addAddress({
        id: crypto.randomUUID(),
        label: draft.label.trim() || "Adresse",
        line1: draft.line1.trim(),
        city: draft.city.trim(),
        country: draft.country.trim() || "CG",
      });
      await userActions.hydrate();
      setDraft(initialDraft);
      setShowForm(false);
      uiActions.showToast("Adresse ajoutée.", "success");
    } catch {
      uiActions.showToast("Impossible d'ajouter cette adresse.", "error");
    } finally {
      setSaving(false);
    }
  };

  const onDelete = async (id: string) => {
    try {
      await userService.deleteAddress(id);
      await userActions.hydrate();
      uiActions.showToast("Adresse supprimée.", "success");
    } catch {
      uiActions.showToast("Suppression impossible.", "error");
    }
  };

  return (
    <>
      <style dangerouslySetInnerHTML={{ __html: pageStyles }} />
      <div id="profile-addresses-react-root" className="w-full min-h-screen bg-gray-50 flex flex-col">
        <header
          className="shrink-0 pt-14 px-5 pb-4 bg-white sticky top-0 z-40 shadow-sm"
          style={{ viewTransitionName: "main-header" as never }}
        >
          <div className="flex items-center justify-between">
            <Link
              id="back-to-profile"
              href="/profile"
              className="w-10 h-10 flex items-center justify-center bg-gray-100 rounded-full text-gray-900"
            >
              <iconify-icon icon="lucide:chevron-left" className="text-2xl"></iconify-icon>
            </Link>
            <h1 className="text-lg font-bold text-gray-900">Mes adresses</h1>
            <div className="w-10"></div>
          </div>
        </header>

        <main
          className="flex-1 overflow-y-auto px-5 pt-6 pb-32"
          style={{ viewTransitionName: "main-content" as never }}
        >
          <button
            id="add-address-btn"
            type="button"
            onClick={() => setShowForm((v) => !v)}
            className="w-full flex items-center justify-between bg-white p-5 rounded-[2rem] border-2 border-dashed border-orange-200 group hover:border-orange-500 transition-all mb-6"
          >
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-orange-50 rounded-2xl flex items-center justify-center text-orange-500 group-hover:bg-orange-500 group-hover:text-white transition-colors">
                <iconify-icon icon="lucide:plus" className="text-2xl"></iconify-icon>
              </div>
              <div className="text-left">
                <span className="block font-bold text-gray-900">Ajouter une adresse</span>
                <span className="text-xs text-gray-400">Maison, bureau ou autre lieu</span>
              </div>
            </div>
            <iconify-icon icon="lucide:chevron-right" className="text-gray-300 text-xl"></iconify-icon>
          </button>

          {showForm ? (
            <div className="bg-white border border-gray-100 rounded-[2rem] p-5 mb-6 space-y-4">
              <input
                type="text"
                placeholder="Label (ex: Domicile)"
                value={draft.label}
                onChange={(event) => setDraft((prev) => ({ ...prev, label: event.target.value }))}
                className="w-full bg-gray-50 border border-gray-100 rounded-xl py-3 px-4 text-sm outline-none focus:ring-2 focus:ring-orange-200"
              />
              <input
                type="text"
                placeholder="Adresse"
                value={draft.line1}
                onChange={(event) => setDraft((prev) => ({ ...prev, line1: event.target.value }))}
                className="w-full bg-gray-50 border border-gray-100 rounded-xl py-3 px-4 text-sm outline-none focus:ring-2 focus:ring-orange-200"
              />
              <div className="grid grid-cols-2 gap-3">
                <input
                  type="text"
                  placeholder="Ville"
                  value={draft.city}
                  onChange={(event) => setDraft((prev) => ({ ...prev, city: event.target.value }))}
                  className="w-full bg-gray-50 border border-gray-100 rounded-xl py-3 px-4 text-sm outline-none focus:ring-2 focus:ring-orange-200"
                />
                <input
                  type="text"
                  placeholder="Pays"
                  value={draft.country}
                  onChange={(event) => setDraft((prev) => ({ ...prev, country: event.target.value }))}
                  className="w-full bg-gray-50 border border-gray-100 rounded-xl py-3 px-4 text-sm outline-none focus:ring-2 focus:ring-orange-200"
                />
              </div>
              <button
                type="button"
                onClick={() => void onCreate()}
                disabled={saving}
                className="w-full bg-orange-500 text-white font-bold py-3 rounded-2xl disabled:opacity-70"
              >
                {saving ? "Ajout..." : "Enregistrer"}
              </button>
            </div>
          ) : null}

          <div>
            <h3 className="text-xs font-bold text-gray-400 uppercase tracking-widest px-1 mb-4">
              Adresses enregistrées
            </h3>
            {loading ? (
              <div className="text-xs text-gray-400 font-medium py-8 text-center">Chargement...</div>
            ) : null}
            {!loading && addresses.length === 0 ? (
              <div className="bg-white rounded-[2rem] p-6 border border-gray-100 text-center">
                <p className="text-sm font-bold text-gray-900">Aucune adresse</p>
                <p className="text-xs text-gray-400 mt-1">
                  Ajoutez une adresse pour simplifier vos livraisons.
                </p>
              </div>
            ) : null}
            <div className="space-y-4">
              {addresses.map((address) => (
                <div
                  key={address.id}
                  className="bg-white rounded-[2rem] p-5 border border-gray-100 flex items-start justify-between gap-4"
                >
                  <div>
                    <p className="text-sm font-bold text-gray-900">{address.label ?? "Adresse"}</p>
                    <p className="text-xs text-gray-500 mt-1">
                      {[address.line1, address.city, address.country].filter(Boolean).join(", ")}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => void onDelete(address.id)}
                    className="text-xs font-bold text-red-500"
                  >
                    Supprimer
                  </button>
                </div>
              ))}
            </div>
          </div>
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
