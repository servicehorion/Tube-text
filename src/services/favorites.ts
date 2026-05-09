import type { Dish, Restaurant } from "../types/restaurant";
import { mapDish, mapRestaurant, maybeMockRequest, requireUserId } from "./supabaseHelpers";
import { supabase } from "./supabaseClient";

export type FavoritesResponse = {
  restaurants: Restaurant[];
  dishes: Dish[];
};

export function fetchFavorites() {
  return (async () => {
    const mock = await maybeMockRequest<FavoritesResponse>("/favorites");
    if (mock) return mock;

    const userId = await requireUserId();
    const { data: restaurantsData, error: restaurantsError } = await supabase
      .from("favorite_restaurants")
      .select(
        "restaurant_id, restaurants:restaurant_id(id, slug, name, description, image, category, rating, delivery_fee_xaf, delivery_time_min, delivery_time_max)"
      )
      .eq("user_id", userId);
    if (restaurantsError) throw new Error(restaurantsError.message);

    const { data: dishesData, error: dishesError } = await supabase
      .from("favorite_dishes")
      .select("dish_id, dishes:dish_id(id, name, description, image, price_xaf, options_groups)")
      .eq("user_id", userId);
    if (dishesError) throw new Error(dishesError.message);

    const restaurants =
      restaurantsData
        ?.filter((row) => row.restaurants)
        .map((row) => mapRestaurant(row.restaurants)) ?? [];
    const dishes = dishesData?.filter((row) => row.dishes).map((row) => mapDish(row.dishes)) ?? [];

    return { restaurants, dishes };
  })();
}

export function addFavorite(payload: { type: "restaurant" | "dish"; id: string }) {
  return (async () => {
    const mock = await maybeMockRequest<void>("/favorites", {
      method: "POST",
      body: JSON.stringify(payload),
    });
    if (mock !== null) return;

    const userId = await requireUserId();
    if (payload.type === "restaurant") {
      const { error } = await supabase
        .from("favorite_restaurants")
        .insert({ user_id: userId, restaurant_id: payload.id });
      if (error) throw new Error(error.message);
      return;
    }

    const { error } = await supabase
      .from("favorite_dishes")
      .insert({ user_id: userId, dish_id: payload.id });
    if (error) throw new Error(error.message);
  })();
}

export function removeFavorite(id: string) {
  return (async () => {
    const mock = await maybeMockRequest<void>(`/favorites/${id}`, {
      method: "DELETE",
    });
    if (mock !== null) return;

    const userId = await requireUserId();
    const [{ error: restaurantError }, { error: dishError }] = await Promise.all([
      supabase.from("favorite_restaurants").delete().eq("user_id", userId).eq("restaurant_id", id),
      supabase.from("favorite_dishes").delete().eq("user_id", userId).eq("dish_id", id),
    ]);
    if (restaurantError) throw new Error(restaurantError.message);
    if (dishError) throw new Error(dishError.message);
  })();
}
