"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { authActions } from "../../../store/authStore";

const pageStyles =
  "\n        body {\n            font-family: 'Inter', sans-serif;\n            -webkit-font-smoothing: antialiased;\n        }\n        html {\n            background-color: #ffffff;\n        }\n        @view-transition {\n            navigation: auto;\n        }\n        ::view-transition {\n            background-color: #ffffff;\n        }\n        ::view-transition-old(brand),\n        ::view-transition-new(brand) {\n            animation: none;\n            mix-blend-mode: normal;\n        }\n        ::view-transition-old(main-content) {\n            animation: 0.25s ease-out both fade-out;\n        }\n        ::view-transition-new(main-content) {\n            animation: 0.25s ease-in 0.1s both fade-in;\n        }\n        @keyframes fade-out {\n            from { opacity: 1; }\n            to { opacity: 0; }\n        }\n        @keyframes fade-in {\n            from { opacity: 0; }\n            to { opacity: 1; }\n        }\n        .input-focus-ring:focus-within {\n            border-color: #f97316;\n            box-shadow: 0 0 0 4px rgba(249, 115, 22, 0.1);\n        }\n    ";

export default function Page() {
  const router = useRouter();
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [terms, setTerms] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [feedback, setFeedback] = useState("");
  const [pending, setPending] = useState(false);

  const onSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!email.trim() || !password.trim()) {
      setFeedback("Veuillez renseigner email et mot de passe.");
      return;
    }
    if (!terms) {
      setFeedback("Vous devez accepter les conditions.");
      return;
    }

    try {
      setPending(true);
      setFeedback("");
      const data = await authActions.signup({
        email: email.trim(),
        password,
        fullName: fullName.trim(),
      });

      if (!data.session.accessToken) {
        setFeedback("Compte cree. Verifiez votre email puis connectez-vous.");
        router.replace("/auth/login");
        return;
      }

      router.replace("/onboarding/address");
    } catch (error) {
      const message = error instanceof Error ? error.message : "Inscription impossible. Reessayez.";
      setFeedback(message);
    } finally {
      setPending(false);
    }
  };

  return (
    <>
      <style dangerouslySetInnerHTML={{ __html: pageStyles }} />
      <div id="signup-react-root" className="w-full h-screen bg-white flex flex-col">
        <header className="shrink-0 pt-14 px-6 flex items-center justify-between">
          <Link
            id="back-link"
            href="/welcome"
            className="w-10 h-10 flex items-center justify-center bg-gray-50 rounded-full text-gray-900 transition-active active:scale-95"
          >
            <iconify-icon icon="lucide:chevron-left" className="text-2xl"></iconify-icon>
          </Link>
          <div style={{ viewTransitionName: "brand" as never }} className="flex items-center justify-center">
            <img
              src="/assets/external/logo_Miam-Yum_5-c87dedfceb.png"
              alt="Miam-Yum Logo"
              className="h-8"
            />
          </div>
          <div className="w-10"></div>
        </header>

        <main style={{ viewTransitionName: "main-content" as never }} className="flex-1 overflow-y-auto px-6 pt-8 pb-[34px]">
          <div className="mb-8">
            <h1 className="text-3xl font-black text-gray-900 leading-tight">
              Creez votre compte <span className="text-orange-500">Gourmet</span>.
            </h1>
            <p className="text-gray-500 mt-2">Commencez votre voyage culinaire avec nous des aujourd&apos;hui.</p>
          </div>

          <form id="signup-form" className="space-y-4" onSubmit={onSubmit}>
            <div className="space-y-1">
              <label htmlFor="name" className="text-[10px] font-bold text-gray-400 uppercase tracking-widest pl-1">
                Nom complet
              </label>
              <div className="flex items-center bg-gray-50 border border-gray-100 rounded-2xl px-4 py-3.5 input-focus-ring transition-all">
                <iconify-icon icon="lucide:user" className="text-gray-400 text-lg mr-3"></iconify-icon>
                <input type="text" id="name" value={fullName} onChange={(event) => setFullName(event.target.value)} placeholder="Jean Dupont" className="bg-transparent w-full text-sm outline-none text-gray-900" />
              </div>
            </div>

            <div className="space-y-1">
              <label htmlFor="email" className="text-[10px] font-bold text-gray-400 uppercase tracking-widest pl-1">
                E-mail ou Telephone
              </label>
              <div className="flex items-center bg-gray-50 border border-gray-100 rounded-2xl px-4 py-3.5 input-focus-ring transition-all">
                <iconify-icon icon="lucide:mail" className="text-gray-400 text-lg mr-3"></iconify-icon>
                <input type="email" id="email" value={email} onChange={(event) => setEmail(event.target.value)} placeholder="jean@exemple.com" className="bg-transparent w-full text-sm outline-none text-gray-900" />
              </div>
            </div>

            <div className="space-y-1">
              <label htmlFor="password" className="text-[10px] font-bold text-gray-400 uppercase tracking-widest pl-1">
                Mot de passe
              </label>
              <div className="flex items-center bg-gray-50 border border-gray-100 rounded-2xl px-4 py-3.5 input-focus-ring transition-all">
                <iconify-icon icon="lucide:lock" className="text-gray-400 text-lg mr-3"></iconify-icon>
                <input id="signup-password-input" type={showPassword ? "text" : "password"} name="password" value={password} onChange={(event) => setPassword(event.target.value)} placeholder="********" className="bg-transparent w-full text-sm outline-none text-gray-900" />
                <button id="signup-password-toggle" type="button" onClick={() => setShowPassword((prev) => !prev)} className="text-gray-400">
                  <iconify-icon id="signup-password-toggle-icon" icon={showPassword ? "lucide:eye" : "lucide:eye-off"} className="text-lg"></iconify-icon>
                </button>
              </div>
            </div>

            <div className="flex items-start gap-3 pt-2 pb-6">
              <div className="relative flex items-center">
                <input
                  type="checkbox"
                  id="terms"
                  checked={terms}
                  onChange={(event) => setTerms(event.target.checked)}
                  className="peer h-5 w-5 cursor-pointer appearance-none rounded-md border border-gray-300 bg-white checked:border-orange-500 checked:bg-orange-500 transition-all"
                />
                <iconify-icon
                  icon="lucide:check"
                  className="absolute left-1 top-1 text-white text-xs opacity-0 peer-checked:opacity-100 transition-opacity pointer-events-none"
                ></iconify-icon>
              </div>
              <label htmlFor="terms" className="text-xs text-gray-500 leading-tight cursor-pointer">
                En m&apos;inscrivant, j&apos;accepte les{" "}
                <a href="/profile/settings" className="text-orange-600 font-semibold">
                  Conditions d&apos;utilisation
                </a>{" "}
                et la{" "}
                <a href="/profile/settings/privacy" className="text-orange-600 font-semibold">
                  Politique de confidentialite
                </a>
                .
              </label>
            </div>

            <button
              id="cta-register"
              type="submit"
              disabled={pending}
              className="w-full bg-orange-500 text-white rounded-2xl py-4 flex items-center justify-center gap-2 shadow-lg shadow-orange-100 font-bold transition-transform active:scale-95"
            >
              <span>{pending ? "Creation..." : "S&apos;inscrire"}</span>
              <iconify-icon icon="lucide:arrow-right" className="text-lg"></iconify-icon>
            </button>
            <p id="signup-feedback" className="text-sm text-center text-gray-500 mt-3">{feedback}</p>
          </form>

          <div className="flex items-center my-8 gap-4">
            <div className="flex-1 h-px bg-gray-100"></div>
            <span className="text-xs text-gray-400 font-medium uppercase tracking-widest">ou s&apos;inscrire avec</span>
            <div className="flex-1 h-px bg-gray-100"></div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <button className="flex items-center justify-center gap-3 bg-white border border-gray-100 rounded-2xl py-3.5 transition-active active:bg-gray-50">
              <iconify-icon icon="logos:google-icon" className="text-xl"></iconify-icon>
              <span className="text-xs font-bold text-gray-900">Google</span>
            </button>
            <button className="flex items-center justify-center gap-3 bg-white border border-gray-100 rounded-2xl py-3.5 transition-active active:bg-gray-50">
              <iconify-icon icon="logos:apple" className="text-xl"></iconify-icon>
              <span className="text-xs font-bold text-gray-900">Apple</span>
            </button>
          </div>

          <div className="mt-10 text-center">
            <p className="text-sm text-gray-500">
              Vous avez deja un compte?{" "}
              <Link id="login-link" href="/auth/login" className="text-orange-600 font-bold ml-1">
                Se connecter
              </Link>
            </p>
          </div>
        </main>
      </div>
    </>
  );
}
