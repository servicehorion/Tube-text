"use client";

import Link from "next/link";
import { useState } from "react";
import { supabase } from "../../../services/supabaseClient";

const pageStyles =
  "\n        body {\n            font-family: 'Inter', sans-serif;\n            -webkit-font-smoothing: antialiased;\n            -moz-osx-font-smoothing: grayscale;\n            background-color: #ffffff;\n        }\n        @view-transition {\n            navigation: auto;\n        }\n        ::view-transition-old(main-content) {\n            animation: 0.25s ease-out both fade-out;\n        }\n        ::view-transition-new(main-content) {\n            animation: 0.25s ease-in 0.1s both fade-in;\n        }\n        @keyframes fade-out {\n            from { opacity: 1; }\n            to { opacity: 0; }\n        }\n        @keyframes fade-in {\n            from { opacity: 0; }\n            to { opacity: 1; }\n        }\n        ::view-transition-old(root),\n        ::view-transition-new(root) {\n            animation: none;\n            mix-blend-mode: normal;\n        }\n    ";

export default function Page() {
  const [email, setEmail] = useState("");
  const [feedback, setFeedback] = useState("");
  const [pending, setPending] = useState(false);

  const onSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!email.trim()) {
      setFeedback("Saisissez une adresse email valide.");
      return;
    }

    try {
      setPending(true);
      setFeedback("");
      const redirectTo = `${window.location.origin}/auth/login`;
      const { error } = await supabase.auth.resetPasswordForEmail(email.trim(), { redirectTo });
      if (error) throw error;
      setFeedback("Email envoye. Verifiez votre boite mail.");
    } catch {
      setFeedback("Echec d'envoi. Reessayez dans un instant.");
    } finally {
      setPending(false);
    }
  };

  return (
    <>
      <style dangerouslySetInnerHTML={{ __html: pageStyles }} />
      <div className="w-full h-screen flex flex-col bg-white">
        <header className="shrink-0 pt-14 px-6 flex items-center">
          <Link
            href="/auth/login"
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
            <h1 className="text-2xl font-extrabold text-gray-900 tracking-tight">Reinitialiser le mot de passe</h1>
            <p className="text-gray-500 text-sm mt-2">
              Entrez votre email pour recevoir un lien de recuperation.
            </p>
          </div>

          <form className="space-y-4" onSubmit={onSubmit}>
            <div>
              <label className="block text-[11px] font-bold text-gray-400 uppercase tracking-widest mb-2 px-1">
                Adresse Email
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                  <iconify-icon icon="lucide:mail" className="text-gray-400"></iconify-icon>
                </div>
                <input
                  id="forgot-password-email"
                  type="email"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  placeholder="votre@email.com"
                  className="w-full h-14 bg-gray-50 border border-gray-100 rounded-2xl pl-11 pr-4 text-sm focus:ring-2 focus:ring-orange-100 focus:border-orange-500 outline-none transition-all placeholder:text-gray-300"
                />
              </div>
            </div>

            <button
              id="forgot-password-submit-btn"
              type="submit"
              disabled={pending}
              className="w-full h-14 bg-orange-500 hover:bg-orange-600 active:scale-[0.98] text-white rounded-2xl font-bold flex items-center justify-center transition-all shadow-lg shadow-orange-100 mt-6"
            >
              {pending ? "Envoi..." : "Envoyer le lien"}
            </button>
          </form>

          <p id="forgot-password-feedback" className="mt-6 text-center text-sm text-gray-500">{feedback}</p>
        </main>
      </div>
    </>
  );
}

