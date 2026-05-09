"use client";

import Link from "next/link";
import { useAppShellData } from "../../hooks/useAppShellData";

type HomeHeaderProps = {
  addressLine?: string;
  profileImage?: string;
  notificationCount?: number;
};

export default function HomeHeader({
  addressLine,
  profileImage,
  notificationCount,
}: HomeHeaderProps) {
  const shell = useAppShellData();
  const resolvedAddressLine = addressLine ?? shell.addressLine;
  const resolvedProfileImage = profileImage ?? shell.profileImage;
  const resolvedNotificationCount = notificationCount ?? shell.notificationCount;

  return (
    <header
      className="shrink-0 pt-12 px-5 pb-4 bg-white sticky top-0 z-30 shadow-sm"
      style={{ viewTransitionName: "header" as never }}
    >
      <div className="flex items-center justify-between mb-6 reveal-item" style={{ animationDelay: "200ms" }}>
        <Link id="address-selector" href="/profile/addresses" className="flex flex-col">
          <span className="text-[10px] text-gray-400 uppercase tracking-wider font-bold">Livrer à</span>
          <div className="flex items-center gap-1 group">
            <iconify-icon
              icon="lucide:map-pin"
              className="text-orange-500 text-lg group-hover:scale-110 transition-transform"
            ></iconify-icon>
            <span className="font-bold text-gray-900 group-hover:text-orange-600 transition-colors">
              {resolvedAddressLine}
            </span>
            <iconify-icon
              icon="lucide:chevron-down"
              className="text-gray-400 group-hover:translate-y-0.5 transition-transform"
            ></iconify-icon>
          </div>
        </Link>

        <div className="flex items-center gap-3">
          <div className="relative group">
            <Link
              id="nav-notifications"
              href="/profile/notifications"
              className="flex items-center justify-center text-gray-600 group-hover:text-orange-500 transition-colors relative"
            >
              <iconify-icon icon="lucide:bell" className="text-2xl"></iconify-icon>
              <span className="absolute -top-2 -right-2 w-5 h-5 bg-orange-500 text-white text-xs font-bold rounded-full flex items-center justify-center border-2 border-white">
                {resolvedNotificationCount}
              </span>
            </Link>
          </div>

          <Link
            id="nav-favorites"
            href="/favorites"
            className="flex items-center justify-center text-gray-400 hover:text-red-500 hover:scale-110 transition-all"
          >
            <iconify-icon icon="lucide:heart" className="text-2xl"></iconify-icon>
          </Link>

          <Link
            id="profile-link"
            href="/profile"
            className="w-10 h-10 rounded-full bg-amber-100 ring-2 ring-white shadow-sm flex items-center justify-center overflow-hidden hover:scale-105 active:scale-95 transition-all duration-300"
          >
            {resolvedProfileImage ? (
              <img src={resolvedProfileImage} alt="Profile" className="w-full h-full object-cover" />
            ) : null}
          </Link>
        </div>
      </div>

      <div className="relative reveal-item" style={{ animationDelay: "300ms" }}>
        <iconify-icon
          icon="lucide:search"
          className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 text-xl"
        ></iconify-icon>
        <input
          type="text"
          placeholder="Chercher restaurants, plats..."
          className="w-full bg-gray-100 rounded-2xl py-4 pl-12 pr-12 text-sm focus:ring-2 focus:ring-orange-500 bg-white border border-transparent focus:border-orange-200 outline-none transition-all duration-300 shadow-sm"
        />
        <Link
          id="header-search-filter"
          href="/search"
          className="absolute right-4 top-1/2 -translate-y-1/2 text-orange-500 flex items-center justify-center hover:scale-110 transition-transform"
        >
          <iconify-icon icon="lucide:sliders-horizontal" className="text-xl"></iconify-icon>
        </Link>
      </div>
    </header>
  );
}
