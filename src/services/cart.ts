import { calculateCart } from "../logic/cart";
import type { Cart } from "../types/cart";
import { supabase } from "./supabaseClient";
import { formatXaf, mapCartItem, maybeMockRequest, requireUserId } from "./supabaseHelpers";

export function fetchCart() {
  return (async () => {
    const mock = await maybeMockRequest<Cart>("/cart");
    if (mock) return mock;

    let userId: string;
    try {
      userId = await requireUserId();
    } catch {
      return calculateCart([], 0);
    }
    const { data, error } = await supabase
      .from("cart_items")
      .select(
        "id, qty, notes, options, unit_price_xaf_snapshot, restaurant_id, dishes:dish_id(id, name, description, image, price_xaf, options_groups), restaurants:restaurant_id(delivery_fee_xaf)"
      )
      .eq("user_id", userId);

    if (error) throw new Error(error.message);

    const items = (data ?? []).map((row) => mapCartItem(row));
    const deliveryFee =
      data?.[0]?.restaurants && "delivery_fee_xaf" in data[0].restaurants
        ? formatXaf((data[0].restaurants as { delivery_fee_xaf?: number }).delivery_fee_xaf ?? 0)
        : 0;

    return calculateCart(items, deliveryFee);
  })();
}

export function updateCart(payload: Partial<Cart>) {
  return (async () => {
    const mock = await maybeMockRequest<Cart>("/cart", {
      method: "POST",
      body: JSON.stringify(payload),
    });
    if (mock) return mock;

    const userId = await requireUserId();
    await supabase.from("cart_items").delete().eq("user_id", userId);

    const items = payload.items ?? [];
    if (items.length > 0) {
      const dishIds = items.map((item) => item.dish.id);
      const { data: dishes, error: dishesError } = await supabase
        .from("dishes")
        .select("id, restaurant_id, price_xaf")
        .in("id", dishIds);
      if (dishesError) throw new Error(dishesError.message);
      const missing = dishIds.filter((id) => !dishes?.some((dish) => dish.id === id));
      if (missing.length) {
        throw new Error(`Missing dishes for cart: ${missing.join(", ")}`);
      }

      const rows = items.map((item) => {
        const dishRow = dishes?.find((dish) => dish.id === item.dish.id);
        if (!dishRow?.restaurant_id) {
          throw new Error(`Missing restaurant for dish ${item.dish.id}`);
        }

        return {
          user_id: userId,
          restaurant_id: dishRow.restaurant_id,
          dish_id: item.dish.id,
          qty: item.quantity,
          notes: item.notes ?? null,
          options: item.selectedOptions ?? null,
          unit_price_xaf_snapshot: dishRow.price_xaf ?? Math.round(item.dish.price),
        };
      });
      const { error } = await supabase.from("cart_items").insert(rows);
      if (error) throw new Error(error.message);
    }

    return fetchCart();
  })();
}

export function clearCart() {
  return (async () => {
    const mock = await maybeMockRequest<void>("/cart", { method: "DELETE" });
    if (mock !== null) return;

    const userId = await requireUserId();
    const { error } = await supabase.from("cart_items").delete().eq("user_id", userId);
    if (error) throw new Error(error.message);
  })();
}
