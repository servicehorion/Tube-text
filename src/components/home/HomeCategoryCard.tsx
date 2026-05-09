"use client";

type HomeCategoryCardProps = {
  icon: string;
  label: string;
  active?: boolean;
};

export default function HomeCategoryCard({ icon, label, active = false }: HomeCategoryCardProps) {
  return (
    <div className="flex flex-col items-center gap-2 shrink-0 group cursor-pointer">
      <div
        className={
          active
            ? "w-16 h-16 bg-[#fde68a] rounded-2xl flex items-center justify-center shadow-md group-hover:scale-110 group-active:scale-90 transition-all duration-300"
            : "w-16 h-16 bg-gray-50 rounded-2xl flex items-center justify-center border border-gray-100 group-hover:bg-white group-hover:shadow-md group-hover:scale-110 group-active:scale-90 transition-all duration-300"
        }
      >
        <iconify-icon
          icon={icon}
          className={active ? "text-3xl text-orange-600" : "text-3xl text-gray-400 group-hover:text-orange-400"}
        ></iconify-icon>
      </div>
      <span
        className={
          active ? "text-xs font-semibold text-gray-700" : "text-xs font-semibold text-gray-500 group-hover:text-gray-900"
        }
      >
        {label}
      </span>
    </div>
  );
}
