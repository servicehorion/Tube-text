"use client";

import Link from "next/link";
import { useAppShellData } from "../../hooks/useAppShellData";

type AppHeaderProps = {
  addressLine?: string;
  profileImage?: string;
  searchPlaceholder?: string;
  showSearch?: boolean;
};

export default function AppHeader({
  addressLine,
  profileImage,
  searchPlaceholder = "Chercher restaurants, plats...",
  showSearch = true,
}: AppHeaderProps) {
  const shell = useAppShellData();
  const resolvedAddressLine = addressLine ?? shell.addressLine;
  const resolvedProfileImage = profileImage ?? shell.profileImage;

  return (
    <header
      className="shrink-0 pt-14 px-5 pb-4 bg-white sticky top-0 z-30"
      style={{ viewTransitionName: "main-header" as never }}
    >
      <div className="flex items-center justify-between mb-6">
        <Link id="address-selector" href="/profile/addresses" className="flex flex-col">
          <span className="text-[10px] text-gray-400 uppercase tracking-wider font-bold">Livrer à</span>
          <div className="flex items-center gap-1">
            <iconify-icon icon="lucide:map-pin" className="text-orange-500 text-lg"></iconify-icon>
            <span className="font-bold text-gray-900">{resolvedAddressLine}</span>
            <iconify-icon icon="lucide:chevron-down" className="text-gray-400"></iconify-icon>
          </div>
        </Link>
        <Link
          id="profile-link"
          href="/profile"
          className="w-10 h-10 rounded-full bg-amber-100 flex items-center justify-center overflow-hidden"
        >
          {resolvedProfileImage ? (
            <img src={resolvedProfileImage} alt="Profile" className="w-full h-full object-cover" />
          ) : null}
        </Link>
      </div>

      {showSearch ? (
        <div className="relative">
          <iconify-icon
            icon="lucide:search"
            className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 text-xl"
          ></iconify-icon>
          <input
            type="text"
            placeholder={searchPlaceholder}
            className="w-full bg-gray-100 rounded-2xl py-4 pl-12 pr-4 text-sm focus:ring-2 focus:ring-amber-200 outline-none transition-all"
          />
          <Link
            id="header-search-filter"
            href="/search"
            className="absolute right-4 top-1/2 -translate-y-1/2 text-orange-500 flex items-center justify-center"
          >
            <iconify-icon icon="lucide:sliders-horizontal" className="text-xl"></iconify-icon>
          </Link>
        </div>
      ) : null}
    </header>
  );
}
