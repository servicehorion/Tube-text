"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState, useSyncExternalStore } from "react";
import { userActions, userStore } from "../../store/userStore";
import type { Address } from "../../types/user";

const STORAGE_KEYS = {
  selectedAddressId: "miam_yum_selected_address",
  deliveryInstructions: "miam_yum_delivery_instructions",
  defaultAddress: "miam_yum_default_address",
};

const pageStyles = "\n        body {\n            font-family: 'Inter', sans-serif;\n            -webkit-font-smoothing: antialiased;\n            -moz-osx-font-smoothing: grayscale;\n        }\n        .no-scrollbar::-webkit-scrollbar {\n            display: none;\n        }\n        .no-scrollbar {\n            -ms-overflow-style: none;\n            scrollbar-width: none;\n        }\n        @view-transition { navigation: auto; }\n        ::view-transition-old(main-content) { animation: 0.25s ease-out both fade-out; }\n        ::view-transition-new(main-content) { animation: 0.25s ease-in 0.1s both fade-in; }\n        @keyframes fade-out { from { opacity: 1; } to { opacity: 0; } }\n        @keyframes fade-in { from { opacity: 0; } to { opacity: 1; } }\n        ::view-transition-old(main-header), ::view-transition-new(main-header),\n        ::view-transition-old(bottom-nav), ::view-transition-new(bottom-nav) {\n            animation: none;\n            mix-blend-mode: normal;\n        }\n    ";

function line1(address: Address) {
  return [address.line1, address.city].filter(Boolean).join(", ");
}

function line2(address: Address) {
  return [address.postalCode, address.country].filter(Boolean).join(" ");
}

export default function Page() {
  const router = useRouter();
  const { addresses } = useSyncExternalStore(userStore.subscribe, userStore.getState, userStore.getState);
  const [selectedAddressId, setSelectedAddressId] = useState<string>("");
  const [instructions, setInstructions] = useState("");
  const [useAsDefault, setUseAsDefault] = useState(true);

  useEffect(() => {
    void userActions.hydrate();
    const savedAddress = localStorage.getItem(STORAGE_KEYS.selectedAddressId) ?? "";
    const savedInstructions = localStorage.getItem(STORAGE_KEYS.deliveryInstructions) ?? "";
    setSelectedAddressId(savedAddress);
    setInstructions(savedInstructions);
  }, []);

  useEffect(() => {
    if (addresses.length === 0) return;
    if (!selectedAddressId || !addresses.some((entry) => entry.id === selectedAddressId)) {
      const fallback = addresses.find((entry) => entry.isDefault) ?? addresses[0];
      if (fallback) {
        setSelectedAddressId(fallback.id);
        setUseAsDefault(Boolean(fallback.isDefault));
      }
    }
  }, [addresses, selectedAddressId]);

  const selectedAddress = useMemo(
    () => addresses.find((entry) => entry.id === selectedAddressId) ?? addresses[0] ?? null,
    [addresses, selectedAddressId]
  );

  const onContinue = () => {
    if (!selectedAddress) {
      router.push("/profile/addresses");
      return;
    }
    localStorage.setItem(STORAGE_KEYS.selectedAddressId, selectedAddress.id);
    localStorage.setItem(STORAGE_KEYS.deliveryInstructions, instructions.trim());
    localStorage.setItem(STORAGE_KEYS.defaultAddress, useAsDefault ? "1" : "0");
    router.push("/checkout/payment");
  };

  const topAddresses = addresses.slice(0, 2);

  return (
    <>
      <style dangerouslySetInnerHTML={{ __html: pageStyles }} />
      <div id="checkout-address-react-root" className="w-full h-screen bg-white flex flex-col">
        <header className="shrink-0 pt-14 px-5 pb-4 bg-white sticky top-0 z-30 border-b border-gray-50" style={{ viewTransitionName: "main-header" as never }}>
          <div className="flex items-center gap-4">
            <Link id="back-to-cart" href="/cart" className="w-10 h-10 flex items-center justify-center rounded-full bg-gray-50 border border-gray-100 active:scale-95 transition-transform">
              <iconify-icon icon="lucide:arrow-left" className="text-xl text-gray-900"></iconify-icon>
            </Link>
            <h1 className="text-xl font-bold text-gray-900">Adresse de livraison</h1>
          </div>
        </header>

        <main className="flex-1 overflow-y-auto pb-32" style={{ viewTransitionName: "main-content" as never }}>
          <section className="px-5 mt-6">
            <div className="relative w-full h-48 rounded-[2rem] overflow-hidden shadow-inner bg-gray-100 group">
              <div className="absolute inset-0 bg-[#e5e7eb] flex items-center justify-center overflow-hidden">
                <img src="/assets/external/6ee8e071cf1c24af0359029704e57041-99f67eb2ec.jpg" className="w-full h-full object-cover opacity-30 blur-[2px]" alt="Map Texture" />
                <div className="absolute inset-0 bg-orange-500/5"></div>
              </div>
              <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 flex flex-col items-center">
                <div className="bg-orange-600 p-2 rounded-full shadow-lg shadow-orange-500/40 relative z-10 animate-bounce"><iconify-icon icon="lucide:map-pin" className="text-white text-2xl"></iconify-icon></div>
                <div className="w-4 h-1 bg-black/10 rounded-full blur-[2px] mt-1"></div>
              </div>
            </div>
          </section>

          <section className="px-5 mt-6">
            <div className="bg-orange-50 border border-orange-100 rounded-3xl p-5">
              <div className="flex justify-between items-start mb-2">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-lg bg-orange-500 flex items-center justify-center"><iconify-icon icon="lucide:home" className="text-white"></iconify-icon></div>
                  <span id="selected-address-label" className="font-bold text-orange-900">{selectedAddress?.label ?? "Adresse"}</span>
                </div>
                <button id="selected-address-edit" className="text-xs font-bold text-orange-600 uppercase tracking-wider" onClick={() => router.push("/profile/addresses")}>Modifier</button>
              </div>
              <p id="selected-address-line1" className="text-sm text-gray-700 leading-relaxed">{selectedAddress ? line1(selectedAddress) : "Aucune adresse sélectionnée"}</p>
              <p id="selected-address-line2" className="text-xs text-gray-500 mt-1 font-medium">{selectedAddress ? line2(selectedAddress) : ""}</p>
            </div>
          </section>

          <section className="mt-8 px-5">
            <h3 className="text-lg font-bold text-gray-900 mb-4">Mes adresses enregistrées</h3>
            <div className="space-y-4">
              {topAddresses.map((address, index) => {
                const checked = selectedAddressId === address.id;
                return (
                  <label key={address.id} className={`relative flex items-center p-4 rounded-3xl border-2 ${checked ? "border-orange-500" : "border-gray-100"} bg-white cursor-pointer active:bg-gray-50`}>
                    <input
                      id={index === 0 ? "address-radio-home" : "address-radio-work"}
                      type="radio"
                      name="address"
                      checked={checked}
                      onChange={() => setSelectedAddressId(address.id)}
                      className="hidden"
                    />
                    <div className="flex-1 flex items-center gap-4">
                      <div className={`w-10 h-10 rounded-xl ${checked ? "bg-orange-100 text-orange-500" : "bg-gray-50 text-gray-400"} flex items-center justify-center`}><iconify-icon icon={index === 0 ? "lucide:home" : "lucide:briefcase"} className="text-xl"></iconify-icon></div>
                      <div>
                        <h4 className="font-bold text-gray-900">{address.label ?? (index === 0 ? "Domicile" : "Adresse")}</h4>
                        <p className="text-xs text-gray-400">{line1(address)}</p>
                      </div>
                    </div>
                    {checked ? <iconify-icon icon="lucide:check-circle" className="text-orange-500 text-xl"></iconify-icon> : <div className="w-5 h-5 rounded-full border-2 border-gray-200"></div>}
                  </label>
                );
              })}

              <button id="address-add-new" className="w-full p-4 rounded-3xl border-2 border-dashed border-gray-200 flex items-center justify-center gap-2 text-gray-500 font-bold active:bg-gray-50 transition-colors" onClick={() => router.push("/profile/addresses")}><iconify-icon icon="lucide:plus" className="text-lg"></iconify-icon><span>Ajouter une nouvelle adresse</span></button>
            </div>
          </section>

          <section className="mt-8 px-5">
            <h3 className="text-lg font-bold text-gray-900 mb-4">Instructions de livraison</h3>
            <div className="relative">
              <textarea id="delivery-instructions" value={instructions} onChange={(event) => setInstructions(event.target.value)} placeholder="Ex: Code porte 1234, laisser devant la porte..." className="w-full bg-gray-100 border-none rounded-3xl p-5 text-sm h-32 focus:ring-2 focus:ring-orange-200 outline-none transition-all resize-none"></textarea>
              <iconify-icon icon="lucide:message-square" className="absolute bottom-5 right-5 text-gray-400 text-xl"></iconify-icon>
            </div>
          </section>

          <section className="px-5 mt-6 flex items-center justify-between">
            <div className="flex flex-col"><span className="font-bold text-gray-900">Adresse par défaut</span><span className="text-xs text-gray-400">Utiliser cette adresse pour mes prochaines commandes</span></div>
            <label className="relative inline-flex items-center cursor-pointer">
              <input id="address-default-toggle" type="checkbox" checked={useAsDefault} onChange={(event) => setUseAsDefault(event.target.checked)} className="sr-only peer" />
              <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full rtl:peer-checked:after:-translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:start-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-orange-500"></div>
            </label>
          </section>

          <div className="fixed bottom-[110px] left-0 w-full px-5 pointer-events-none">
            <button id="cta-continue-payment" onClick={onContinue} className="pointer-events-auto flex items-center justify-center gap-3 w-full bg-orange-500 text-white font-bold py-5 rounded-[2rem] shadow-xl shadow-orange-200 active:scale-[0.98] transition-all"><span>Continuer au paiement</span><iconify-icon icon="lucide:chevron-right" className="text-xl"></iconify-icon></button>
          </div>
        </main>

        <nav className="shrink-0 fixed bottom-0 w-full bg-white border-t border-gray-100 px-6 pt-3 pb-[34px] z-50 flex justify-between items-center" style={{ viewTransitionName: "bottom-nav" as never }}>
          <Link id="nav-home" href="/" className="flex flex-col items-center gap-1 group"><iconify-icon icon="lucide:home" className="text-2xl text-gray-300 group-hover:text-gray-500 transition-colors"></iconify-icon><span className="text-[10px] font-medium text-gray-400">Accueil</span></Link>
          <Link id="nav-search" href="/explore" className="flex flex-col items-center gap-1 group"><iconify-icon icon="lucide:search" className="text-2xl text-gray-300 group-hover:text-gray-500 transition-colors"></iconify-icon><span className="text-[10px] font-medium text-gray-400">Explorer</span></Link>
          <Link id="nav-orders" href="/orders" className="flex flex-col items-center gap-1 group"><iconify-icon icon="lucide:shopping-bag" className="text-2xl text-orange-500"></iconify-icon><span className="text-[10px] font-bold text-orange-500">Commandes</span></Link>
          <Link id="nav-wallet" href="/profile/wallet" className="flex flex-col items-center gap-1 group"><iconify-icon icon="lucide:wallet" className="text-2xl text-gray-300 group-hover:text-gray-500 transition-colors"></iconify-icon><span className="text-[10px] font-medium text-gray-400">Portefeuille</span></Link>
          <Link id="nav-profile" href="/profile" className="flex flex-col items-center gap-1 group"><iconify-icon icon="lucide:user" className="text-2xl text-gray-300 group-hover:text-gray-500 transition-colors"></iconify-icon><span className="text-[10px] font-medium text-gray-400">Profil</span></Link>
        </nav>
      </div>
    </>
  );
}

