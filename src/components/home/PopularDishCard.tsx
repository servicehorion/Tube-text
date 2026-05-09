"use client";

import Link from "next/link";
import type { Dish } from "../../types/restaurant";

type Props = {
  dish: Dish;
  href: string;
  addHref?: string;
};

function formatCFA(value: number) {
  return `${Math.round(value).toLocaleString("fr-FR")} CFA`;
}

export default function PopularDishCard({ dish, href, addHref = "/cart" }: Props) {
  return (
    <div className="bg-white rounded-[2rem] p-3 shadow-sm border border-gray-100 relative group hover:shadow-lg hover:scale-[1.03] transition-all duration-300">
      <Link href={href} className="block">
        <div className="relative h-32 w-full rounded-2xl overflow-hidden mb-3">
          {dish.imageUrl ? (
            <img src={dish.imageUrl} alt={dish.name} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700" />
          ) : null}
          <span className="absolute top-2 left-2 bg-[#fde68a] text-orange-700 px-2 py-1 rounded-lg text-[10px] font-extrabold shadow-sm">
            {formatCFA(dish.price)}
          </span>
        </div>
        <h5 className="font-bold text-sm text-gray-900 truncate">{dish.name}</h5>
        <p className="text-[11px] text-gray-400 truncate">{dish.description ?? ""}</p>
      </Link>
      <Link
        href={addHref}
        className="absolute -bottom-2 right-2 bg-orange-500 text-white w-8 h-8 rounded-full shadow-lg shadow-orange-100 flex items-center justify-center hover:bg-orange-600 hover:scale-110 active:scale-90 transition-all"
      >
        <iconify-icon icon="lucide:plus" className="text-xl"></iconify-icon>
      </Link>
    </div>
  );
}
