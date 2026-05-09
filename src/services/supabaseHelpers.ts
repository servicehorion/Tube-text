import type { CartItem } from "../types/cart";
import type { Dish, DishOption, DishOptionGroup, Restaurant } from "../types/restaurant";
import { supabase } from "./supabaseClient";

const USE_MOCK_DB = process.env.NEXT_PUBLIC_DB_MODE === "mock";

export async function requireUserId() {
  const { data, error } = await supabase.auth.getUser();
  if (error || !data.user) {
    throw new Error("User not authenticated");
  }
  return data.user.id;
}

export async function maybeMockRequest<T>(path: string, options?: RequestInit) {
  if (!USE_MOCK_DB) return null;
  const { mockRequest } = await import("./mockServer");
  const res = await mockRequest(path, options);
  if (!res.ok) throw new Error(res.message);
  return res.data as T;
}

export function formatXaf(value: number | string | null | undefined) {
  if (value === null || value === undefined) return 0;
  if (typeof value === "string") return Number(value);
  return value;
}

export function mapRestaurant(row: {
  id: string;
  slug: string;
  name: string;
  description: string | null;
  image: string | null;
  category?: string | null;
  rating: number | null;
  delivery_fee_xaf: number | null;
  delivery_time_min: number | null;
  delivery_time_max: number | null;
}): Restaurant {
  return {
    id: row.id,
    slug: row.slug,
    name: row.name,
    description: row.description ?? undefined,
    imageUrl: row.image ?? undefined,
    category: row.category ?? undefined,
    rating: row.rating ?? undefined,
    deliveryFee: row.delivery_fee_xaf ?? undefined,
    deliveryTimeMin: row.delivery_time_min ?? undefined,
    deliveryTimeMax: row.delivery_time_max ?? undefined,
  };
}

export function mapDish(row: {
  id: string;
  name: string;
  description: string | null;
  image: string | null;
  price_xaf: number;
  is_available?: boolean | null;
  is_active?: boolean | null;
  options_groups?: unknown | null;
}): Dish {
  const optionGroups = parseOptionGroups(row.options_groups);
  return {
    id: row.id,
    name: row.name,
    description: row.description ?? undefined,
    imageUrl: row.image ?? undefined,
    price: formatXaf(row.price_xaf),
    isAvailable: (row.is_available ?? true) && (row.is_active ?? true),
    optionGroups: optionGroups.length ? optionGroups : undefined,
    options: flattenOptions(optionGroups),
  };
}

function flattenOptions(groups: DishOptionGroup[]): DishOption[] | undefined {
  const all = groups.flatMap((group) => group.options);
  return all.length ? all : undefined;
}

function parseOptionGroups(raw: unknown): DishOptionGroup[] {
  if (!Array.isArray(raw)) return [];
  const groups: DishOptionGroup[] = [];

  raw.forEach((groupRaw, groupIndex) => {
    if (!groupRaw || typeof groupRaw !== "object") return;
    const groupObj = groupRaw as {
      id?: string;
      name?: string;
      label?: string;
      required?: boolean;
      isRequired?: boolean;
      maxSelect?: number;
      max?: number;
      options?: unknown[];
      items?: unknown[];
    };

    const optionRows = Array.isArray(groupObj.options)
      ? groupObj.options
      : Array.isArray(groupObj.items)
        ? groupObj.items
        : [];

    const options = optionRows
      .map((optionRaw, optionIndex) => {
        if (!optionRaw || typeof optionRaw !== "object") return null;
        const optionObj = optionRaw as {
          id?: string;
          name?: string;
          label?: string;
          priceDelta?: number | string;
          price_delta_xaf?: number | string;
          price?: number | string;
          extra?: number | string;
        };
        const priceDelta =
          typeof optionObj.priceDelta === "number"
            ? optionObj.priceDelta
            : typeof optionObj.price_delta_xaf === "number"
              ? optionObj.price_delta_xaf
              : typeof optionObj.price === "number"
                ? optionObj.price
                : typeof optionObj.extra === "number"
                  ? optionObj.extra
                  : typeof optionObj.priceDelta === "string"
                    ? Number(optionObj.priceDelta)
                    : typeof optionObj.price_delta_xaf === "string"
                      ? Number(optionObj.price_delta_xaf)
                      : typeof optionObj.price === "string"
                        ? Number(optionObj.price)
                        : typeof optionObj.extra === "string"
                          ? Number(optionObj.extra)
                          : undefined;

        return {
          id: optionObj.id ?? `opt-${groupIndex}-${optionIndex}`,
          name: optionObj.name ?? optionObj.label ?? "Option",
          priceDelta:
            typeof priceDelta === "number" && Number.isFinite(priceDelta)
              ? priceDelta
              : undefined,
        };
      })
      .filter((option) => option !== null) as DishOption[];

    if (!options.length) return;
    groups.push({
      id: groupObj.id ?? `group-${groupIndex}`,
      name: groupObj.name ?? groupObj.label ?? `Choix ${groupIndex + 1}`,
      required: Boolean(groupObj.required ?? groupObj.isRequired),
      maxSelect:
        typeof groupObj.maxSelect === "number"
          ? groupObj.maxSelect
          : typeof groupObj.max === "number"
            ? groupObj.max
            : undefined,
      options,
    });
  });

  return groups;
}

export function mapCartItem(row: {
  id: string;
  qty: number;
  notes: string | null;
  options: unknown | null;
  dishes: {
    id: string;
    name: string;
    description: string | null;
    image: string | null;
    price_xaf: number;
    options_groups?: unknown | null;
  } | null;
}): CartItem {
  const dish = row.dishes ? mapDish(row.dishes) : { id: "unknown", name: "", price: 0 };
  return {
    id: row.id,
    dish,
    quantity: row.qty,
    notes: row.notes ?? undefined,
    selectedOptions: Array.isArray(row.options)
      ? row.options.map((opt) => String(opt))
      : undefined,
  };
}
