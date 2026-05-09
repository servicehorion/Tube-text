"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import * as paymentService from "../../../../services/payments";
import { uiActions } from "../../../../store/uiStore";

const pageStyles = `body {
  font-family: 'Inter', sans-serif;
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
}
@view-transition { navigation: auto; }
::view-transition-old(main-content) { animation: 0.25s ease-out both fade-out; }
::view-transition-new(main-content) { animation: 0.25s ease-in 0.1s both fade-in; }
@keyframes fade-out { from { opacity: 1; } to { opacity: 0; } }
@keyframes fade-in { from { opacity: 0; } to { opacity: 1; } }
::view-transition-old(bottom-nav), ::view-transition-new(bottom-nav) {
  animation: none;
  mix-blend-mode: normal;
}`;

function last4FromCard(value: string) {
  const digits = value.replace(/\D/g, "");
  return digits.slice(-4);
}

export default function Page() {
  const router = useRouter();
  const [holderName, setHolderName] = useState("");
  const [cardNumber, setCardNumber] = useState("");
  const [expiry, setExpiry] = useState("");
  const [cvv, setCvv] = useState("");
  const [saving, setSaving] = useState(false);

  const onSave = async () => {
    if (!holderName.trim() || !cardNumber.trim()) {
      uiActions.showToast("Formulaire incomplet.", "error");
      return;
    }
    try {
      setSaving(true);
      await paymentService.addPaymentMethod({
        type: "card",
        label: holderName.trim(),
        last4: last4FromCard(cardNumber),
      });
      uiActions.showToast("Carte enregistrée.", "success");
      router.push("/profile/payment-methods");
    } catch {
      uiActions.showToast("Impossible d'enregistrer la carte.", "error");
    } finally {
      setSaving(false);
    }
  };

  return (
    <>
      <style dangerouslySetInnerHTML={{ __html: pageStyles }} />
      <div id="payment-add-react-root" className="w-full min-h-screen bg-white flex flex-col">
        <header className="shrink-0 pt-14 px-5 pb-4 bg-white sticky top-0 z-30">
          <div className="flex items-center gap-4">
            <Link
              id="back-to-payment-methods"
              href="/profile/payment-methods"
              className="w-10 h-10 flex items-center justify-center rounded-full bg-gray-50 hover:bg-gray-100 transition-colors"
            >
              <iconify-icon icon="lucide:chevron-left" className="text-xl text-gray-900"></iconify-icon>
            </Link>
            <h1 className="text-xl font-bold text-gray-900">Ajouter une carte</h1>
          </div>
        </header>

        <main
          className="flex-1 overflow-y-auto pb-28 px-5 pt-4"
          style={{ viewTransitionName: "main-content" as never }}
        >
          <section className="bg-white border border-gray-100 rounded-[2rem] p-6 shadow-sm">
            <div className="space-y-5">
              <div>
                <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">
                  Nom sur la carte
                </label>
                <input
                  id="card-holder-name"
                  type="text"
                  value={holderName}
                  onChange={(event) => setHolderName(event.target.value)}
                  className="mt-2 w-full bg-gray-50 border border-gray-100 rounded-xl py-4 px-4 text-sm outline-none focus:ring-2 focus:ring-orange-200"
                  placeholder="Ex: Jean M."
                />
              </div>
              <div>
                <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">
                  Numero de carte
                </label>
                <input
                  id="card-number"
                  type="text"
                  value={cardNumber}
                  onChange={(event) => setCardNumber(event.target.value)}
                  className="mt-2 w-full bg-gray-50 border border-gray-100 rounded-xl py-4 px-4 text-sm outline-none focus:ring-2 focus:ring-orange-200"
                  placeholder="1234 5678 9012 3456"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">
                    Expiration
                  </label>
                  <input
                    id="card-expiry"
                    type="text"
                    value={expiry}
                    onChange={(event) => setExpiry(event.target.value)}
                    className="mt-2 w-full bg-gray-50 border border-gray-100 rounded-xl py-4 px-4 text-sm outline-none focus:ring-2 focus:ring-orange-200"
                    placeholder="MM/AA"
                  />
                </div>
                <div>
                  <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">
                    CVV
                  </label>
                  <input
                    id="card-cvv"
                    type="password"
                    value={cvv}
                    onChange={(event) => setCvv(event.target.value)}
                    className="mt-2 w-full bg-gray-50 border border-gray-100 rounded-xl py-4 px-4 text-sm outline-none focus:ring-2 focus:ring-orange-200"
                    placeholder="123"
                  />
                </div>
              </div>
            </div>
          </section>
        </main>

        <div className="fixed bottom-0 left-0 w-full bg-white px-5 pt-3 pb-6 border-t border-gray-100">
          <button
            id="save-card"
            type="button"
            onClick={() => void onSave()}
            disabled={saving}
            className="w-full bg-orange-500 text-white font-extrabold py-4 rounded-[2rem] flex items-center justify-center gap-3 shadow-lg shadow-orange-100 active:scale-[0.98] transition-all disabled:opacity-70"
          >
            <span>{saving ? "Enregistrement..." : "Enregistrer la carte"}</span>
            <iconify-icon icon="lucide:check-circle" className="text-xl"></iconify-icon>
          </button>
        </div>
      </div>
    </>
  );
}
