import type { Category, Dish, MenuSection, Restaurant } from "../types/restaurant";
import { supabase } from "./supabaseClient";
import { mapDish, mapRestaurant, maybeMockRequest } from "./supabaseHelpers";

export function fetchCategories() {
  return (async () => {
    const mock = await maybeMockRequest<Category[]>("/categories");
    if (mock) return mock;

    const { data, error } = await supabase.from("restaurants").select("category");
    if (error) throw new Error(error.message);
    const unique = Array.from(new Set((data ?? []).map((row) => row.category)));
    return unique
      .filter((category): category is string => Boolean(category))
      .map((category) => ({ id: category, name: category }));
  })();
}

export function fetchRestaurants(
  query?: string,
  tag?: string,
  page = 0,
  limit = 20,
  options?: {
    minRating?: number;
    sort?: "rating" | "delivery_time" | "fee";
  }
) {
  return (async () => {
    const params = new URLSearchParams();
    if (query) params.set("q", query);
    if (tag) params.set("tag", tag);
    if (page) params.set("page", String(page));
    if (limit) params.set("limit", String(limit));
    const suffix = params.toString() ? `?${params.toString()}` : "";
    const mock = await maybeMockRequest<Restaurant[]>(`/restaurants${suffix}`);
    if (mock) return mock;

    let queryBuilder = supabase
      .from("restaurants")
      .select(
        "id, slug, name, description, image, rating, delivery_fee_xaf, delivery_time_min, delivery_time_max, category"
      );

    if (query) {
      queryBuilder = queryBuilder.or(`name.ilike.%${query}%,description.ilike.%${query}%`);
    }
    if (tag) {
      queryBuilder = queryBuilder.eq("category", tag);
    }
    if (options?.minRating) {
      queryBuilder = queryBuilder.gte("rating", options.minRating);
    }
    if (options?.sort === "rating") {
      queryBuilder = queryBuilder.order("rating", { ascending: false });
    }
    if (options?.sort === "delivery_time") {
      queryBuilder = queryBuilder.order("delivery_time_min", { ascending: true });
    }
    if (options?.sort === "fee") {
      queryBuilder = queryBuilder.order("delivery_fee_xaf", { ascending: true });
    }

    const from = page * limit;
    const to = from + limit - 1;
    const { data, error } = await queryBuilder.range(from, to);
    if (error) throw new Error(error.message);
    return (data ?? []).map((row) => mapRestaurant(row));
  })();
}

export function fetchRestaurantBySlug(slug: string) {
  return (async () => {
    const mock = await maybeMockRequest<Restaurant>(`/restaurants/${slug}`);
    if (mock) return mock;

    const { data, error } = await supabase
      .from("restaurants")
      .select(
        "id, slug, name, description, image, rating, delivery_fee_xaf, delivery_time_min, delivery_time_max, category"
      )
      .eq("slug", slug)
      .maybeSingle();
    if (error || !data) throw new Error(error?.message ?? "Restaurant not found");
    return mapRestaurant(data);
  })();
}

export function fetchRestaurantMenu(slug: string) {
  return (async () => {
    const mock = await maybeMockRequest<MenuSection[]>(`/restaurants/${slug}/menu`);
    if (mock) return mock;

    const { data: restaurant, error: restaurantError } = await supabase
      .from("restaurants")
      .select("id")
      .eq("slug", slug)
      .maybeSingle();
    if (restaurantError || !restaurant) {
      throw new Error(restaurantError?.message ?? "Restaurant not found");
    }

    const { data, error } = await supabase
      .from("dishes")
      .select(
        "id, name, description, image, price_xaf, options_groups, section, sort_order, is_available, is_active"
      )
      .eq("restaurant_id", restaurant.id)
      .order("section", { ascending: true })
      .order("sort_order", { ascending: true });

    if (error) throw new Error(error.message);

    const grouped = new Map<string, Dish[]>();
    (data ?? []).forEach((row) => {
      const dish = mapDish(row);
      const section = row.section ?? "Menu";
      grouped.set(section, [...(grouped.get(section) ?? []), dish]);
    });

    return Array.from(grouped.entries()).map(([title, items], idx) => ({
      id: `section-${idx}`,
      title,
      items,
    }));
  })();
}

export function fetchDishById(id: string) {
  return (async () => {
    const mock = await maybeMockRequest<Dish>(`/dishes/${id}`);
    if (mock) return mock;

    const { data, error } = await supabase
      .from("dishes")
      .select(
        "id, name, description, image, price_xaf, options_groups, is_available, is_active"
      )
      .eq("id", id)
      .maybeSingle();
    if (error || !data) throw new Error(error?.message ?? "Dish not found");
    return mapDish(data);
  })();
}
