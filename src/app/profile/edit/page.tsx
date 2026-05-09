"use client";

import Link from "next/link";
import { useEffect, useState, useSyncExternalStore } from "react";
import { uiActions } from "../../../store/uiStore";
import { userActions, userStore } from "../../../store/userStore";

const pageStyles =
  "body { font-family: 'Inter', sans-serif; -webkit-font-smoothing: antialiased; -moz-osx-font-smoothing: grayscale; } .no-scrollbar::-webkit-scrollbar { display: none; } .no-scrollbar { -ms-overflow-style: none; scrollbar-width: none; } @view-transition { navigation: auto; } ::view-transition-old(main-content) { animation: 0.25s ease-out both fade-out; } ::view-transition-new(main-content) { animation: 0.25s ease-in 0.1s both fade-in; } @keyframes fade-out { from { opacity: 1; } to { opacity: 0; } } @keyframes fade-in { from { opacity: 0; } to { opacity: 1; } } ::view-transition-old(main-header), ::view-transition-new(main-header), ::view-transition-old(bottom-nav), ::view-transition-new(bottom-nav) { animation: none; mix-blend-mode: normal; }";

export default function Page() {
  const { profile } = useSyncExternalStore(userStore.subscribe, userStore.getState, userStore.getState);
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [birthDate, setBirthDate] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    void userActions.hydrate();
  }, []);

  useEffect(() => {
    if (!profile) return;
    setFullName(profile.fullName ?? "");
    setPhone(profile.phone ?? "");
    setEmail(profile.email ?? "");
    setBirthDate(profile.birthDate ?? "");
  }, [profile]);

  const onSave = async () => {
    try {
      setSaving(true);
      await userActions.updateProfile({
        fullName: fullName.trim(),
        phone: phone.trim() || undefined,
        email: email.trim(),
        birthDate: birthDate.trim() || undefined,
      });
      uiActions.showToast("Profil mis à jour.", "success");
    } catch {
      uiActions.showToast("Impossible de mettre à jour le profil.", "error");
    } finally {
      setSaving(false);
    }
  };

  return (
    <>
      <style dangerouslySetInnerHTML={{ __html: pageStyles }} />
      <div id="profile-edit-react-root" className="w-full h-screen flex flex-col bg-white">
        <header
          className="shrink-0 pt-14 px-5 pb-4 bg-white sticky top-0 z-30"
          style={{ viewTransitionName: "main-header" as never }}
        >
          <div className="flex items-center gap-4">
            <Link
              id="back-to-profile"
              href="/profile"
              className="w-10 h-10 rounded-full bg-gray-50 flex items-center justify-center text-gray-900 border border-gray-100"
            >
              <iconify-icon icon="lucide:chevron-left" className="text-xl"></iconify-icon>
            </Link>
            <h1 className="text-xl font-bold text-gray-900">Modifier le profil</h1>
          </div>
        </header>

        <main
          className="flex-1 overflow-y-auto pb-[34px] px-6"
          style={{ viewTransitionName: "main-content" as never }}
        >
          <div className="flex flex-col items-center mt-6 mb-8">
            <div className="relative">
              <div className="w-28 h-28 rounded-full border-4 border-white shadow-xl overflow-hidden bg-amber-100">
                {profile?.avatarUrl ? (
                  <img
                    src={profile.avatarUrl}
                    alt="Avatar"
                    className="w-full h-full object-cover"
                  />
                ) : null}
              </div>
              <button
                id="change-avatar-btn"
                type="button"
                className="absolute bottom-0 right-0 w-9 h-9 bg-orange-500 rounded-full text-white flex items-center justify-center shadow-lg border-2 border-white"
              >
                <iconify-icon icon="lucide:camera" className="text-lg"></iconify-icon>
              </button>
            </div>
            <p className="mt-3 text-xs font-semibold text-orange-500 uppercase tracking-widest">
              Changer la photo
            </p>
          </div>

          <form
            className="space-y-6"
            onSubmit={(event) => {
              event.preventDefault();
              void onSave();
            }}
          >
            <div>
              <label className="block text-[11px] font-bold text-gray-400 uppercase tracking-wider mb-2">
                Nom complet
              </label>
              <div className="relative">
                <iconify-icon
                  icon="lucide:user"
                  className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 text-lg"
                ></iconify-icon>
                <input
                  id="edit-full-name"
                  type="text"
                  value={fullName}
                  onChange={(event) => setFullName(event.target.value)}
                  className="w-full bg-gray-50 rounded-2xl py-4 pl-12 pr-4 text-sm font-medium text-gray-900 focus:ring-2 focus:ring-orange-100 outline-none transition-all border border-gray-100"
                />
              </div>
            </div>
            <div>
              <label className="block text-[11px] font-bold text-gray-400 uppercase tracking-wider mb-2">
                Téléphone
              </label>
              <div className="relative">
                <iconify-icon
                  icon="lucide:phone"
                  className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 text-lg"
                ></iconify-icon>
                <input
                  id="edit-phone"
                  type="tel"
                  value={phone}
                  onChange={(event) => setPhone(event.target.value)}
                  className="w-full bg-gray-50 rounded-2xl py-4 pl-12 pr-4 text-sm font-medium text-gray-900 focus:ring-2 focus:ring-orange-100 outline-none transition-all border border-gray-100"
                />
              </div>
            </div>
            <div>
              <label className="block text-[11px] font-bold text-gray-400 uppercase tracking-wider mb-2">
                Email
              </label>
              <div className="relative">
                <iconify-icon
                  icon="lucide:mail"
                  className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 text-lg"
                ></iconify-icon>
                <input
                  id="edit-email"
                  type="email"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  className="w-full bg-gray-50 rounded-2xl py-4 pl-12 pr-4 text-sm font-medium text-gray-900 focus:ring-2 focus:ring-orange-100 outline-none transition-all border border-gray-100"
                />
              </div>
            </div>
            <div>
              <label className="block text-[11px] font-bold text-gray-400 uppercase tracking-wider mb-2">
                Date de naissance
              </label>
              <div className="relative">
                <iconify-icon
                  icon="lucide:calendar"
                  className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 text-lg"
                ></iconify-icon>
                <input
                  id="edit-birthdate"
                  type="date"
                  value={birthDate}
                  onChange={(event) => setBirthDate(event.target.value)}
                  className="w-full bg-gray-50 rounded-2xl py-4 pl-12 pr-4 text-sm font-medium text-gray-900 focus:ring-2 focus:ring-orange-100 outline-none transition-all border border-gray-100"
                />
              </div>
            </div>
            <div className="pt-4">
              <button
                id="save-profile-cta"
                type="submit"
                disabled={saving}
                className="w-full bg-orange-500 text-white py-4 rounded-2xl font-bold shadow-lg shadow-orange-100 flex items-center justify-center gap-2 hover:bg-orange-600 transition-colors disabled:opacity-70"
              >
                {saving ? "Enregistrement..." : "Enregistrer"}
              </button>
            </div>
          </form>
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
