"use client";

import Link from "next/link";

const pageStyles =
  "\n        body {\n            font-family: 'Inter', sans-serif;\n            -webkit-font-smoothing: antialiased;\n            -moz-osx-font-smoothing: grayscale;\n            background-color: #ffffff;\n        }\n        @view-transition {\n            navigation: auto;\n        }\n        ::view-transition-old(main-content) {\n            animation: 0.25s ease-out both fade-out;\n        }\n        ::view-transition-new(main-content) {\n            animation: 0.25s ease-in 0.1s both fade-in;\n        }\n        @keyframes fade-out {\n            from { opacity: 1; }\n            to { opacity: 0; }\n        }\n        @keyframes fade-in {\n            from { opacity: 0; }\n            to { opacity: 1; }\n        }\n        .permission-card {\n            transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);\n        }\n        .permission-card:active {\n            transform: scale(0.98);\n        }\n    ";

export default function Page() {
  return (
    <>
      <style dangerouslySetInnerHTML={{ __html: pageStyles }} />
      <div id="onboarding-permissions-react-root" className="w-full h-screen flex flex-col bg-white overflow-hidden">
        <header className="shrink-0 pt-14 px-6 pb-4 flex items-center justify-between">
          <Link id="back-to-onboarding-1" href="/welcome" className="w-10 h-10 flex items-center justify-center rounded-full bg-gray-50 text-gray-900 active:bg-gray-100 transition-colors">
            <iconify-icon icon="lucide:arrow-left" className="text-xl"></iconify-icon>
          </Link>
          <img src="/assets/external/logo_Miam-Yum_5-c87dedfceb.png" alt="Miam-Yum" className="h-8" />
          <div className="w-10"></div>
        </header>

        <main style={{ viewTransitionName: "main-content" as never }} className="flex-1 flex flex-col px-8 pt-6">
          <div className="mb-10 text-center">
            <h1 className="text-3xl font-black text-gray-900 leading-tight mb-3">On s&apos;occupe de tout</h1>
            <p className="text-gray-500 text-[15px] leading-relaxed">
              Pour une expérience optimale, nous avons besoin de quelques accès.
            </p>
          </div>

          <div className="space-y-6">
            <div className="permission-card flex items-start gap-5 p-5 bg-gray-50 rounded-3xl border border-gray-100">
              <div className="w-14 h-14 shrink-0 rounded-2xl bg-orange-100 flex items-center justify-center text-orange-600">
                <iconify-icon icon="lucide:map-pin" className="text-2xl"></iconify-icon>
              </div>
              <div className="flex-1">
                <h3 className="font-bold text-gray-900 mb-1">Géolocalisation</h3>
                <p className="text-xs text-gray-500 leading-normal">
                  Trouvez les restaurants les plus proches et suivez votre livraison en temps réel.
                </p>
              </div>
            </div>

            <div className="permission-card flex items-start gap-5 p-5 bg-gray-50 rounded-3xl border border-gray-100">
              <div className="w-14 h-14 shrink-0 rounded-2xl bg-blue-100 flex items-center justify-center text-blue-600">
                <iconify-icon icon="lucide:bell" className="text-2xl"></iconify-icon>
              </div>
              <div className="flex-1">
                <h3 className="font-bold text-gray-900 mb-1">Notifications</h3>
                <p className="text-xs text-gray-500 leading-normal">
                  Soyez informé dès que votre commande est prête et profitez d&apos;offres exclusives.
                </p>
              </div>
            </div>
          </div>

          <div className="mt-auto mb-10 flex justify-center gap-2">
            <div className="w-2 h-2 rounded-full bg-gray-200"></div>
            <div className="w-6 h-2 rounded-full bg-orange-500"></div>
            <div className="w-2 h-2 rounded-full bg-gray-200"></div>
          </div>
        </main>

        <footer className="shrink-0 px-8 pb-[34px] flex flex-col gap-4">
          <Link id="next-step-signup" href="/auth/signup" className="w-full h-[60px] bg-orange-500 rounded-2xl flex items-center justify-center text-white font-bold text-base shadow-lg shadow-orange-100 active:bg-orange-600 transition-colors">
            Continuer
          </Link>
          <Link id="skip-permissions" href="/auth/signup" className="w-full h-12 flex items-center justify-center text-gray-400 font-semibold text-sm">
            Plus tard
          </Link>
        </footer>
      </div>
    </>
  );
}
