"use client";

import Link from "next/link";

type BottomNavTab = "home" | "search" | "orders" | "wallet" | "profile";

type BottomNavProps = {
  active: BottomNavTab;
};

function itemClass(active: boolean) {
  return active
    ? "text-2xl text-orange-500"
    : "text-2xl text-gray-300 group-hover:text-gray-500 transition-colors";
}

function labelClass(active: boolean) {
  return active
    ? "text-[10px] font-bold text-orange-500"
    : "text-[10px] font-medium text-gray-400";
}

export default function BottomNav({ active }: BottomNavProps) {
  return (
    <nav
      className="shrink-0 fixed bottom-0 w-full bg-white border-t border-gray-100 px-6 pt-3 pb-[34px] z-50 flex justify-between items-center"
      style={{ viewTransitionName: "bottom-nav" as never }}
    >
      <Link id="nav-home" href="/" className="flex flex-col items-center gap-1 group">
        <iconify-icon icon="lucide:home" className={itemClass(active === "home")}></iconify-icon>
        <span className={labelClass(active === "home")}>Accueil</span>
      </Link>
      <Link id="nav-search" href="/explore" className="flex flex-col items-center gap-1 group">
        <iconify-icon icon="lucide:search" className={itemClass(active === "search")}></iconify-icon>
        <span className={labelClass(active === "search")}>Explorer</span>
      </Link>
      <Link id="nav-orders" href="/orders" className="flex flex-col items-center gap-1 group">
        <iconify-icon icon="lucide:shopping-bag" className={itemClass(active === "orders")}></iconify-icon>
        <span className={labelClass(active === "orders")}>Commandes</span>
      </Link>
      <Link id="nav-wallet" href="/profile/wallet" className="flex flex-col items-center gap-1 group">
        <iconify-icon icon="lucide:wallet" className={itemClass(active === "wallet")}></iconify-icon>
        <span className={labelClass(active === "wallet")}>Portefeuille</span>
      </Link>
      <Link id="nav-profile" href="/profile" className="flex flex-col items-center gap-1 group">
        <iconify-icon icon="lucide:user" className={itemClass(active === "profile")}></iconify-icon>
        <span className={labelClass(active === "profile")}>Profil</span>
      </Link>
    </nav>
  );
}
