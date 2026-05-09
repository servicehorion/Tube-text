import type { Metadata } from "next";
import Script from "next/script";
import "./globals.css";
import AuthGate from "../components/auth/AuthGate";
import UiBindings from "../components/ui/UiBindings";

export const metadata: Metadata = {
  title: {
    default: "Miam-Yum | Livraison de repas à Brazzaville",
    template: "%s | Miam-Yum",
  },
  description:
    "Commandez en ligne auprès de vos restaurants préférés à Brazzaville. Livraison rapide 30-45 min, paiement MTN MoMo & Airtel Money.",
  keywords: ["livraison repas", "Brazzaville", "commande en ligne", "fastfood Congo"],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="fr">
      <head>
        <Script
          src="https://code.iconify.design/iconify-icon/1.0.7/iconify-icon.min.js"
          strategy="beforeInteractive"
        />
      </head>
      <body className="font-satoshi antialiased bg-white text-brand-dark">
        <AuthGate>
          <UiBindings />
          {children}
        </AuthGate>
      </body>
    </html>
  );
}
