"use client";

import { Icon } from "@iconify/react";
import Image from "next/image";
import Link from "next/link";

export default function AuthPage() {
  return (
    <div className="w-full h-screen bg-white flex flex-col items-center justify-center px-6">
      <Image
        src="/assets/external/logo_Miam-Yum_5-c87dedfceb.png"
        alt="Miam-Yum"
        width={160}
        height={64}
        className="h-16 w-auto mb-6"
      />
      <h1 className="text-2xl font-bold text-gray-900">Bienvenue</h1>
      <p className="text-sm text-gray-500 mt-2">Connectez-vous ou creez un compte.</p>
      <div className="mt-8 w-full space-y-3">
        <Link
          href="/auth/login"
          className="w-full bg-orange-500 text-white py-4 rounded-2xl font-bold flex items-center justify-center gap-2"
        >
          <Icon icon="lucide:log-in" />
          Se connecter
        </Link>
        <Link
          href="/auth/signup"
          className="w-full bg-gray-900 text-white py-4 rounded-2xl font-bold flex items-center justify-center gap-2"
        >
          <Icon icon="lucide:user-plus" />
          Creer un compte
        </Link>
      </div>
    </div>
  );
}
