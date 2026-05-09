"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { authActions } from "../../../store/authStore";

const pageStyles =
  "\n        body {\n            font-family: 'Inter', sans-serif;\n            -webkit-font-smoothing: antialiased;\n            -moz-osx-font-smoothing: grayscale;\n            background-color: #ffffff;\n        }\n        @view-transition {\n            navigation: auto;\n        }\n        ::view-transition-old(main-content) {\n            animation: 0.25s ease-out both fade-out;\n        }\n        ::view-transition-new(main-content) {\n            animation: 0.25s ease-in 0.1s both fade-in;\n        }\n        @keyframes fade-out {\n            from { opacity: 1; }\n            to { opacity: 0; }\n        }\n        @keyframes fade-in {\n            from { opacity: 0; }\n            to { opacity: 1; }\n        }\n        ::view-transition-old(root),\n        ::view-transition-new(root) {\n            animation: none;\n            mix-blend-mode: normal;\n        }\n    ";

export default function Page() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [feedback, setFeedback] = useState("");
  const [pending, setPending] = useState(false);

  const onSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!email.trim() || !password.trim()) {
      setFeedback("Veuillez saisir email et mot de passe.");
      return;
    }

    try {
      setPending(true);
      setFeedback("");
      await authActions.login(email.trim(), password);
      router.replace("/");
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : "Connexion impossible. Verifiez vos identifiants.";
      setFeedback(message);
    } finally {
      setPending(false);
    }
  };

  return (
    <>
      <style dangerouslySetInnerHTML={{ __html: pageStyles }} />
      <div id="login-react-root" className="w-full h-screen flex flex-col bg-white">
        <header className="shrink-0 pt-14 px-6 flex items-center">
          <Link
            id="back-to-welcome-link"
            href="/welcome"
            className="w-10 h-10 flex items-center justify-center rounded-full bg-gray-50 border border-gray-100"
          >
            <iconify-icon icon="lucide:chevron-left" className="text-xl text-gray-900"></iconify-icon>
          </Link>
        </header>

        <main style={{ viewTransitionName: "main-content" as never }} className="flex-1 px-8 py-10">
          <div className="mb-10 text-center">
            <img
              src="/assets/external/logo_Miam-Yum_5-c87dedfceb.png"
              alt="Miam-Yum Logo"
              className="h-16 mx-auto mb-6"
            />
            <h1 className="text-2xl font-extrabold text-gray-900 tracking-tight">Bon retour !</h1>
            <p className="text-gray-500 text-sm mt-2">Connectez-vous pour continuer a savourer.</p>
          </div>

          <form id="login-form" className="space-y-4" onSubmit={onSubmit}>
            <div>
              <label className="block text-[11px] font-bold text-gray-400 uppercase tracking-widest mb-2 px-1">
                Adresse Email
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                  <iconify-icon icon="lucide:mail" className="text-gray-400"></iconify-icon>
                </div>
                <input
                  id="login-email-input"
                  type="email"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  placeholder="votre@email.com"
                  className="w-full h-14 bg-gray-50 border border-gray-100 rounded-2xl pl-11 pr-4 text-sm focus:ring-2 focus:ring-orange-100 focus:border-orange-500 outline-none transition-all placeholder:text-gray-300"
                />
              </div>
            </div>

            <div>
              <div className="flex justify-between items-center mb-2 px-1">
                <label className="block text-[11px] font-bold text-gray-400 uppercase tracking-widest">
                  Mot de passe
                </label>
                <Link
                  id="forgot-password-link"
                  href="/auth/forgot-password"
                  className="text-[11px] font-bold text-orange-500 uppercase tracking-widest"
                >
                  Oublie ?
                </Link>
              </div>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                  <iconify-icon icon="lucide:lock" className="text-gray-400"></iconify-icon>
                </div>
                <input
                  id="login-password-input"
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  placeholder="********"
                  className="w-full h-14 bg-gray-50 border border-gray-100 rounded-2xl pl-11 pr-12 text-sm focus:ring-2 focus:ring-orange-100 focus:border-orange-500 outline-none transition-all placeholder:text-gray-300"
                />
                <button
                  id="login-password-toggle"
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  className="absolute inset-y-0 right-0 pr-4 flex items-center text-gray-400"
                >
                  <iconify-icon id="login-password-toggle-icon" icon={showPassword ? "lucide:eye" : "lucide:eye-off"}></iconify-icon>
                </button>
              </div>
            </div>

            <button
              id="login-submit-btn"
              type="submit"
              disabled={pending}
              className="w-full h-14 bg-orange-500 hover:bg-orange-600 active:scale-[0.98] text-white rounded-2xl font-bold flex items-center justify-center transition-all shadow-lg shadow-orange-100 mt-6"
            >
              {pending ? "Connexion..." : "Se connecter"}
            </button>
            <p id="login-feedback" className="text-sm text-center text-gray-500 mt-3">
              {feedback}
            </p>
          </form>

          <div className="relative my-10">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-gray-100"></div>
            </div>
            <div className="relative flex justify-center text-[10px] uppercase font-bold tracking-widest">
              <span className="bg-white px-4 text-gray-400">Ou continuer avec</span>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <button className="flex items-center justify-center h-14 border border-gray-100 rounded-2xl bg-white hover:bg-gray-50 transition-colors active:scale-95">
              <iconify-icon icon="logos:google-icon" className="text-xl"></iconify-icon>
            </button>
            <button className="flex items-center justify-center h-14 border border-gray-100 rounded-2xl bg-white hover:bg-gray-50 transition-colors active:scale-95">
              <iconify-icon icon="logos:apple" className="text-2xl"></iconify-icon>
            </button>
          </div>
        </main>

        <footer className="shrink-0 px-8 pb-[34px] text-center">
          <p className="text-sm text-gray-500">
            Pas encore de compte?{" "}
            <Link id="go-to-signup-link" href="/auth/signup" className="text-orange-500 font-bold hover:underline">
              Inscrivez-vous
            </Link>
          </p>
        </footer>
      </div>
    </>
  );
}
