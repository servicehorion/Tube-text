"use client";

import Link from "next/link";
import { useState } from "react";
import * as authService from "../../../../services/auth";
import { uiActions } from "../../../../store/uiStore";

const pageStyles =
  "\n        body {\n            font-family: 'Inter', sans-serif;\n            -webkit-font-smoothing: antialiased;\n            -moz-osx-font-smoothing: grayscale;\n        }\n        .no-scrollbar::-webkit-scrollbar { display: none; }\n        .no-scrollbar { -ms-overflow-style: none; scrollbar-width: none; }\n        @view-transition { navigation: auto; }\n        ::view-transition-old(main-content) { animation: 0.25s ease-out both fade-out; }\n        ::view-transition-new(main-content) { animation: 0.25s ease-in 0.1s both fade-in; }\n        @keyframes fade-out { from { opacity: 1; } to { opacity: 0; } }\n        @keyframes fade-in { from { opacity: 0; } to { opacity: 1; } }\n        ::view-transition-old(main-header), ::view-transition-new(main-header),\n        ::view-transition-old(bottom-nav), ::view-transition-new(bottom-nav) {\n            animation: none;\n            mix-blend-mode: normal;\n        }\n    ";

function isStrongPassword(value: string) {
  return (
    value.length >= 8 &&
    /[A-Z]/.test(value) &&
    /\d/.test(value) &&
    /[^A-Za-z0-9]/.test(value)
  );
}

export default function Page() {
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [saving, setSaving] = useState(false);

  const onSubmit = async () => {
    if (!currentPassword || !newPassword || !confirmPassword) {
      uiActions.showToast("Remplissez tous les champs.", "error");
      return;
    }
    if (newPassword !== confirmPassword) {
      uiActions.showToast("Les mots de passe ne correspondent pas.", "error");
      return;
    }
    if (!isStrongPassword(newPassword)) {
      uiActions.showToast("Mot de passe trop faible.", "error");
      return;
    }

    try {
      setSaving(true);
      await authService.updatePassword(newPassword);
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
      uiActions.showToast("Mot de passe mis à jour.", "success");
    } catch {
      uiActions.showToast("Impossible de changer le mot de passe.", "error");
    } finally {
      setSaving(false);
    }
  };

  return (
    <>
      <style dangerouslySetInnerHTML={{ __html: pageStyles }} />
      <div className="w-full min-h-screen bg-gray-50 flex flex-col">
        <header className="shrink-0 pt-14 px-5 pb-4 bg-white sticky top-0 z-30 shadow-sm shadow-gray-100" style={{ viewTransitionName: "main-header" as never }}>
          <div className="flex items-center gap-4">
            <Link id="back-to-settings" href="/profile/settings" className="w-10 h-10 flex items-center justify-center rounded-xl bg-gray-100 text-gray-900 hover:bg-gray-200 transition-colors">
              <iconify-icon icon="lucide:chevron-left" className="text-2xl"></iconify-icon>
            </Link>
            <h1 className="text-xl font-bold text-gray-900">Mot de passe</h1>
          </div>
        </header>

        <main className="flex-1 overflow-y-auto pb-32 flex justify-center" style={{ viewTransitionName: "main-content" as never }}>
          <div className="w-full max-w-xl px-5 mt-8">
            <div className="bg-white rounded-3xl p-6 lg:p-8 shadow-sm border border-gray-100">
              <form
                onSubmit={(event) => {
                  event.preventDefault();
                  void onSubmit();
                }}
                className="space-y-6"
              >
                <div className="space-y-2">
                  <label htmlFor="current_password" className="text-sm font-semibold text-gray-700">
                    Mot de passe actuel
                  </label>
                  <div className="relative">
                    <input type={showPassword ? "text" : "password"} id="current_password" value={currentPassword} onChange={(event) => setCurrentPassword(event.target.value)} placeholder="••••••••" className="w-full px-4 py-4 bg-gray-50 border border-gray-200 rounded-2xl focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 outline-none transition-all" />
                  </div>
                </div>

                <div className="space-y-2">
                  <label htmlFor="new_password" className="text-sm font-semibold text-gray-700">
                    Nouveau mot de passe
                  </label>
                  <div className="relative">
                    <input type={showPassword ? "text" : "password"} id="new_password" value={newPassword} onChange={(event) => setNewPassword(event.target.value)} placeholder="••••••••" className="w-full px-4 py-4 bg-gray-50 border border-gray-200 rounded-2xl focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 outline-none transition-all" />
                    <button type="button" onClick={() => setShowPassword((v) => !v)} className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600">
                      <iconify-icon icon={showPassword ? "lucide:eye-off" : "lucide:eye"} className="text-xl"></iconify-icon>
                    </button>
                  </div>
                </div>

                <div className="bg-gray-50 rounded-2xl p-4 space-y-3">
                  <h3 className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-1">Critères de sécurité</h3>
                  <div className="flex items-center gap-3">
                    <iconify-icon icon={newPassword.length >= 8 ? "lucide:check-circle-2" : "lucide:circle"} className={newPassword.length >= 8 ? "text-green-500 text-lg" : "text-gray-300 text-lg"}></iconify-icon>
                    <span className="text-sm text-gray-600">Minimum 8 caractères</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <iconify-icon icon={/[A-Z]/.test(newPassword) ? "lucide:check-circle-2" : "lucide:circle"} className={/[A-Z]/.test(newPassword) ? "text-green-500 text-lg" : "text-gray-300 text-lg"}></iconify-icon>
                    <span className="text-sm text-gray-600">Au moins 1 majuscule</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <iconify-icon icon={/\d/.test(newPassword) ? "lucide:check-circle-2" : "lucide:circle"} className={/\d/.test(newPassword) ? "text-green-500 text-lg" : "text-gray-300 text-lg"}></iconify-icon>
                    <span className="text-sm text-gray-600">Au moins 1 chiffre</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <iconify-icon icon={/[^A-Za-z0-9]/.test(newPassword) ? "lucide:check-circle-2" : "lucide:circle"} className={/[^A-Za-z0-9]/.test(newPassword) ? "text-green-500 text-lg" : "text-gray-300 text-lg"}></iconify-icon>
                    <span className="text-sm text-gray-600">Au moins 1 caractère spécial</span>
                  </div>
                </div>

                <div className="space-y-2">
                  <label htmlFor="confirm_password" className="text-sm font-semibold text-gray-700">
                    Confirmer le nouveau mot de passe
                  </label>
                  <div className="relative">
                    <input type={showPassword ? "text" : "password"} id="confirm_password" value={confirmPassword} onChange={(event) => setConfirmPassword(event.target.value)} placeholder="••••••••" className="w-full px-4 py-4 bg-gray-50 border border-gray-200 rounded-2xl focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 outline-none transition-all" />
                  </div>
                </div>

                <div className="pt-4">
                  <button type="submit" disabled={saving} className="w-full py-4 bg-orange-500 hover:bg-orange-600 active:scale-[0.98] text-white rounded-2xl font-bold transition-all shadow-lg shadow-orange-500/20 disabled:opacity-70">
                    {saving ? "Mise à jour..." : "Mettre à jour le mot de passe"}
                  </button>
                  <Link id="forgot-password-link" href="/auth/forgot-password" className="block text-center mt-6 text-sm font-semibold text-orange-500 hover:text-orange-600 underline underline-offset-4">
                    Oublié votre mot de passe ?
                  </Link>
                </div>
              </form>
            </div>

            <p className="text-center text-[11px] text-gray-400 mt-8">
              Pour votre sécurité, nous vous recommandons de ne pas réutiliser d&apos;anciens mots de passe.
            </p>
          </div>
        </main>
      </div>
    </>
  );
}
