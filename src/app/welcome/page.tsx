"use client";

import Link from "next/link";

const pageStyles =
  "\n        body {\n            font-family: 'Inter', sans-serif;\n            -webkit-font-smoothing: antialiased;\n            -moz-osx-font-smoothing: grayscale;\n            background-color: #FFFFFF;\n        }\n        @view-transition {\n            navigation: auto;\n        }\n        ::view-transition-old(main-content) {\n            animation: 0.25s ease-out both fade-out;\n        }\n        ::view-transition-new(main-content) {\n            animation: 0.25s ease-in 0.1s both fade-in;\n        }\n        @keyframes fade-out { from { opacity: 1; } to { opacity: 0; } }\n        @keyframes fade-in { from { opacity: 0; } to { opacity: 1; } }\n        ::view-transition-old(root),\n        ::view-transition-new(root) {\n            animation: none;\n            mix-blend-mode: normal;\n        }\n        .animate-float {\n            animation: float 6s ease-in-out infinite;\n        }\n        @keyframes float {\n            0% { transform: translateY(0px); }\n            50% { transform: translateY(-20px); }\n            100% { transform: translateY(0px); }\n        }\n    ";

export default function Page() {
  return (
    <>
      <style dangerouslySetInnerHTML={{ __html: pageStyles }} />
      <div
        id="welcome-react-root"
        className="w-full h-screen bg-white flex flex-col overflow-hidden"
        style={{ viewTransitionName: "main-content" as never }}
      >
        <div className="absolute top-[-10%] right-[-10%] w-[300px] h-[300px] bg-amber-50 rounded-full blur-3xl opacity-50"></div>
        <div className="absolute bottom-[-5%] left-[-10%] w-[250px] h-[250px] bg-orange-50 rounded-full blur-3xl opacity-50"></div>

        <main className="flex-1 flex flex-col items-center justify-between px-8 pt-14 pb-[34px] relative z-10">
          <div className="flex-1 flex items-center justify-center">
            <div className="animate-float">
              <img
                src="/assets/external/logo_Miam-Yum_6_orange-removebg-preview-80e25c0838.png"
                alt="Miam-Yum Logo"
                className="w-80 h-80 object-contain"
              />
            </div>
          </div>

          <div className="w-full pb-10 flex flex-col items-center text-center">
            <h1 className="text-4xl font-black text-gray-900 leading-tight mb-4">
              Savourez chaque <br />
              <span className="text-orange-500">moment.</span>
            </h1>

            <p className="text-gray-500 text-sm leading-relaxed max-w-[280px] mb-12">
              Découvrez les meilleurs restaurants de votre ville livrés directement à votre porte.
            </p>

            <Link
              id="btn-next"
              href="/onboarding/permissions"
              className="w-full bg-orange-500 hover:bg-orange-600 active:scale-95 transition-all text-white py-5 rounded-[2rem] font-bold text-lg shadow-xl shadow-orange-200 flex items-center justify-center gap-2 group"
            >
              Suivant
              <iconify-icon
                icon="lucide:arrow-right"
                className="text-xl group-hover:translate-x-1 transition-transform"
              ></iconify-icon>
            </Link>

            <div className="mt-6 flex items-center gap-1.5">
              <span className="text-gray-400 text-sm">Déjà un compte ?</span>
              <Link id="link-login" href="/auth/login" className="text-orange-600 font-bold text-sm hover:underline">
                Se connecter
              </Link>
            </div>
          </div>
        </main>

        <div className="w-32 h-1.5 bg-gray-100 rounded-full mx-auto mb-2 opacity-30"></div>
      </div>
    </>
  );
}
