"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { useAuth } from "../../../hooks/useAuth";
import * as userService from "../../../services/user";
import { userActions } from "../../../store/userStore";

const pageStyles =
  "\n        body {\n            font-family: 'Inter', sans-serif;\n            -webkit-font-smoothing: antialiased;\n            -moz-osx-font-smoothing: grayscale;\n            background-color: #ffffff;\n        }\n        @view-transition {\n            navigation: auto;\n        }\n        ::view-transition-old(main-content) {\n            animation: 0.25s ease-out both fade-out;\n        }\n        ::view-transition-new(main-content) {\n            animation: 0.25s ease-in 0.1s both fade-in;\n        }\n        @keyframes fade-out { from { opacity: 1; transform: translateY(0); } to { opacity: 0; transform: translateY(-10px); } }\n        @keyframes fade-in { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: translateY(0); } }\n        .map-grid {\n            background-size: 30px 30px;\n            background-image: linear-gradient(to right, #f3f4f6 1px, transparent 1px), linear-gradient(to bottom, #f3f4f6 1px, transparent 1px);\n        }\n    ";

const DRAFT_KEY = "miam_yum_onboarding_address_draft";

type DraftPayload = {
  line1: string;
  city: string;
  postalCode: string;
  country: string;
  lat?: number;
  lng?: number;
};

function makeDraft(line1: string): DraftPayload {
  const parts = line1
    .split(",")
    .map((value) => value.trim())
    .filter(Boolean);
  return {
    line1: parts[0] ?? line1.trim(),
    city: parts[1] ?? "Brazzaville",
    postalCode: parts[2] ?? "",
    country: "CG",
  };
}

export default function Page() {
  const router = useRouter();
  const { user } = useAuth();
  const [addressInput, setAddressInput] = useState("");
  const [geoCoords, setGeoCoords] = useState<{ lat: number; lng: number } | null>(null);
  const [locating, setLocating] = useState(false);
  const [pending, setPending] = useState(false);
  const [feedback, setFeedback] = useState("");

  useEffect(() => {
    const saved = window.localStorage.getItem(DRAFT_KEY);
    if (!saved) return;
    try {
      const draft = JSON.parse(saved) as DraftPayload;
      if (draft.line1) setAddressInput([draft.line1, draft.city].filter(Boolean).join(", "));
      if (typeof draft.lat === "number" && typeof draft.lng === "number") {
        setGeoCoords({ lat: draft.lat, lng: draft.lng });
      }
    } catch {
      // ignore malformed draft
    }
  }, []);

  const previewLine1 = useMemo(() => {
    if (!addressInput.trim()) return "123 Rue de Paris";
    const parsed = makeDraft(addressInput);
    return parsed.line1;
  }, [addressInput]);

  const previewLine2 = useMemo(() => {
    if (!addressInput.trim()) return "Brazzaville, Congo";
    const parsed = makeDraft(addressInput);
    return [parsed.city, parsed.country].filter(Boolean).join(", ");
  }, [addressInput]);

  const onUseCurrentLocation = () => {
    if (!("geolocation" in navigator)) {
      setFeedback("Geolocalisation indisponible sur cet appareil.");
      return;
    }

    setLocating(true);
    setFeedback("");
    navigator.geolocation.getCurrentPosition(
      (position) => {
        setLocating(false);
        const { latitude, longitude } = position.coords;
        setGeoCoords({ lat: latitude, lng: longitude });
        setAddressInput("Position actuelle, Brazzaville");
      },
      () => {
        setLocating(false);
        setFeedback("Impossible de recuperer votre position.");
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  };

  const onSaveAndContinue = async () => {
    if (!addressInput.trim()) {
      setFeedback("Veuillez saisir une adresse.");
      return;
    }

    const draft = makeDraft(addressInput);
    const payload: DraftPayload = {
      ...draft,
      lat: geoCoords?.lat,
      lng: geoCoords?.lng,
    };
    window.localStorage.setItem(DRAFT_KEY, JSON.stringify(payload));

    if (!user?.id) {
      router.push("/auth/signup");
      return;
    }

    setPending(true);
    setFeedback("");
    try {
      await userService.addAddress({
        id: typeof crypto !== "undefined" && "randomUUID" in crypto ? crypto.randomUUID() : `${Date.now()}`,
        label: "Domicile",
        line1: payload.line1,
        city: payload.city,
        postalCode: payload.postalCode || undefined,
        country: payload.country,
        lat: payload.lat,
        lng: payload.lng,
        isDefault: true,
      });
      await userActions.hydrate();
      window.localStorage.removeItem(DRAFT_KEY);
      router.push("/");
    } catch {
      setFeedback("Impossible d'enregistrer cette adresse pour le moment.");
    } finally {
      setPending(false);
    }
  };

  return (
    <>
      <style dangerouslySetInnerHTML={{ __html: pageStyles }} />
      <div
        id="onboarding-address-react-root"
        className="w-full h-screen flex flex-col bg-white overflow-hidden"
        style={{ viewTransitionName: "main-content" as never }}
      >
        <header className="shrink-0 pt-14 px-6 pb-4 flex items-center justify-between">
          <Link
            id="back-link"
            href="/auth/signup"
            className="w-12 h-12 rounded-2xl border border-gray-100 flex items-center justify-center text-gray-900 active:scale-95 transition-transform"
          >
            <iconify-icon icon="lucide:chevron-left" className="text-2xl"></iconify-icon>
          </Link>
          <h1 className="text-lg font-bold text-gray-900">Adresse de livraison</h1>
          <div className="w-12"></div>
        </header>

        <main className="flex-1 flex flex-col px-6">
          <div className="mt-4 space-y-4">
            <p className="text-gray-500 text-sm leading-relaxed">
              Ou souhaitez-vous etre livre ? Nous utiliserons cette adresse pour trouver les restaurants a proximite.
            </p>

            <div className="relative">
              <iconify-icon
                icon="lucide:search"
                className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 text-xl"
              ></iconify-icon>
              <input
                type="text"
                value={addressInput}
                onChange={(event) => setAddressInput(event.target.value)}
                placeholder="Entrez votre adresse..."
                className="w-full bg-gray-50 border border-gray-100 rounded-2xl py-4 pl-12 pr-4 text-sm focus:ring-2 focus:ring-orange-200 focus:bg-white outline-none transition-all"
              />
            </div>

            <button
              type="button"
              onClick={onUseCurrentLocation}
              className="w-full flex items-center gap-3 p-4 rounded-2xl border border-orange-100 bg-orange-50/30 text-orange-600 active:scale-[0.98] transition-all"
            >
              <div className="w-8 h-8 rounded-full bg-orange-100 flex items-center justify-center">
                <iconify-icon icon="lucide:navigation" className="text-lg"></iconify-icon>
              </div>
              <span className="text-sm font-bold">
                {locating ? "Localisation..." : "Utiliser ma position actuelle"}
              </span>
            </button>
          </div>

          <div className="mt-8 flex-1 relative min-h-[300px] mb-6 rounded-[2.5rem] overflow-hidden border border-gray-100 shadow-inner">
            <div className="absolute inset-0 bg-[#f9fafb] map-grid">
              <div className="absolute top-1/4 left-1/4 w-32 h-20 bg-gray-100 rounded-lg transform -rotate-12"></div>
              <div className="absolute top-1/2 right-1/4 w-24 h-40 bg-gray-100 rounded-lg transform rotate-6"></div>
              <div className="absolute bottom-1/4 left-1/3 w-40 h-12 bg-gray-100 rounded-lg"></div>

              <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 flex flex-col items-center">
                <div className="relative">
                  <div className="absolute -inset-4 bg-orange-500/20 rounded-full animate-ping"></div>
                  <div className="relative z-10 bg-orange-500 text-white w-12 h-12 rounded-full flex items-center justify-center shadow-xl shadow-orange-500/40 border-4 border-white">
                    <iconify-icon icon="lucide:map-pin" className="text-2xl"></iconify-icon>
                  </div>
                </div>
                <div className="mt-3 bg-white px-4 py-2 rounded-xl shadow-lg border border-gray-50 flex flex-col items-center">
                  <span className="text-[10px] font-extrabold text-orange-500 uppercase tracking-tighter">
                    Livrer ici
                  </span>
                  <div className="w-2 h-2 bg-white border-b border-r border-gray-50 transform rotate-45 -mb-3"></div>
                </div>
              </div>
            </div>

            <div className="absolute right-4 bottom-4 flex flex-col gap-2">
              <button
                type="button"
                className="w-10 h-10 bg-white rounded-xl shadow-md flex items-center justify-center text-gray-500 active:bg-gray-50"
              >
                <iconify-icon icon="lucide:plus"></iconify-icon>
              </button>
              <button
                type="button"
                className="w-10 h-10 bg-white rounded-xl shadow-md flex items-center justify-center text-gray-500 active:bg-gray-50"
              >
                <iconify-icon icon="lucide:minus"></iconify-icon>
              </button>
            </div>
          </div>

          <div className="mb-8 space-y-4">
            <div className="flex items-start gap-4 p-4 rounded-3xl bg-gray-50">
              <iconify-icon icon="lucide:map-pin" className="text-orange-500 text-xl mt-1"></iconify-icon>
              <div className="flex-1">
                <h4 className="text-sm font-bold text-gray-900">{previewLine1}</h4>
                <p className="text-xs text-gray-400">{previewLine2}</p>
              </div>
              <button
                type="button"
                onClick={() => {
                  const input = document.querySelector("#onboarding-address-react-root input");
                  if (input instanceof HTMLInputElement) input.focus();
                }}
                className="text-orange-500 text-xs font-bold"
              >
                Modifier
              </button>
            </div>

            {feedback ? <p className="text-xs text-red-500 px-1">{feedback}</p> : null}

            <button
              id="cta-finish-onboarding"
              type="button"
              onClick={() => void onSaveAndContinue()}
              disabled={pending}
              className="w-full bg-orange-500 text-white font-bold py-5 rounded-[2rem] flex items-center justify-center gap-2 shadow-lg shadow-orange-200 active:scale-[0.97] transition-all disabled:opacity-70"
            >
              {pending ? "Enregistrement..." : "Enregistrer et Continuer"}
              <iconify-icon icon="lucide:arrow-right" className="text-xl"></iconify-icon>
            </button>
          </div>
        </main>

        <footer className="shrink-0 pb-[34px] flex justify-center gap-2">
          <div className="w-2 h-2 rounded-full bg-gray-200"></div>
          <div className="w-2 h-2 rounded-full bg-gray-200"></div>
          <div className="w-2 h-2 rounded-full bg-gray-200"></div>
          <div className="w-6 h-2 rounded-full bg-orange-500"></div>
        </footer>
      </div>
    </>
  );
}
