import type { CartItem } from "../types/cart";
import type { Order } from "../types/order";
import type { Address } from "../types/user";
import { calculateCart } from "../logic/cart";
import { supabase } from "./supabaseClient";
import {
  formatXaf,
  mapDish,
  mapRestaurant,
  maybeMockRequest,
  requireUserId,
} from "./supabaseHelpers";

export function fetchOrders() {
  return (async () => {
    const mock = await maybeMockRequest<Order[]>("/orders");
    if (mock) return mock;

    const userId = await requireUserId();
    const { data, error } = await supabase
      .from("orders")
      .select(
        "id, status, total_xaf, created_at, rating, rating_comment, restaurant_id, restaurants: restaurant_id (id, slug, name, description, image, rating, delivery_fee_xaf, delivery_time_min, delivery_time_max), order_items (id, qty, dish_id, dish_name_snapshot, unit_price_xaf_snapshot, dishes: dish_id (id, name, description, image, price_xaf, options_groups))"
      )
      .eq("user_id", userId)
      .order("created_at", { ascending: false });
    if (error) throw new Error(error.message);

    return (data ?? []).map((row) => {
      const items: CartItem[] =
        row.order_items?.map((item) => ({
          id: item.id,
          quantity: item.qty,
          dish: item.dishes
            ? mapDish(item.dishes)
            : {
                id: item.dish_id,
                name: item.dish_name_snapshot,
                price: formatXaf(item.unit_price_xaf_snapshot),
              },
        })) ?? [];

      return {
        id: row.id,
        restaurant: mapRestaurant(row.restaurants),
        items,
        status: row.status,
        total: formatXaf(row.total_xaf),
        createdAt: row.created_at,
        rating: row.rating ?? null,
        ratingComment: row.rating_comment ?? null,
      } as Order;
    });
  })();
}

export function fetchOrderById(id: string) {
  return (async () => {
    const mock = await maybeMockRequest<Order>(`/orders/${id}`);
    if (mock) return mock;

    const userId = await requireUserId();
    const { data, error } = await supabase
      .from("orders")
      .select(
        "id, status, total_xaf, created_at, rating, rating_comment, restaurant_id, restaurants: restaurant_id (id, slug, name, description, image, rating, delivery_fee_xaf, delivery_time_min, delivery_time_max), order_items (id, qty, dish_id, dish_name_snapshot, unit_price_xaf_snapshot, dishes: dish_id (id, name, description, image, price_xaf, options_groups))"
      )
      .eq("id", id)
      .eq("user_id", userId)
      .maybeSingle();
    if (error || !data) throw new Error(error?.message ?? "Order not found");

    const items: CartItem[] =
      data.order_items?.map((item) => ({
        id: item.id,
        quantity: item.qty,
        dish: item.dishes
          ? mapDish(item.dishes)
          : {
              id: item.dish_id,
              name: item.dish_name_snapshot,
              price: formatXaf(item.unit_price_xaf_snapshot),
            },
      })) ?? [];

    return {
      id: data.id,
      restaurant: mapRestaurant(data.restaurants),
      items,
      status: data.status,
      total: formatXaf(data.total_xaf),
      createdAt: data.created_at,
      rating: data.rating ?? null,
      ratingComment: data.rating_comment ?? null,
    } as Order;
  })();
}

type CreateOrderMeta = {
  deliveryAddressId?: string | null;
  deliveryAddress?: Address | null;
  paymentMethodId?: string | null;
  paymentMethodLabel?: string | null;
};

export function createOrder(payload: Partial<Order>, meta?: CreateOrderMeta) {
  return (async () => {
    const mock = await maybeMockRequest<Order>("/orders", {
      method: "POST",
      body: JSON.stringify(payload),
    });
    if (mock) return mock;

    const userId = await requireUserId();
    const items = payload.items ?? [];
    const deliveryFee = payload.restaurant?.deliveryFee ?? 0;
    const cart = calculateCart(items, deliveryFee);

    let restaurantId = payload.restaurant?.id;
    if (!restaurantId) {
      const firstDishId = items[0]?.dish?.id;
      if (!firstDishId) throw new Error("Missing restaurant for order");
      const { data: dishRow, error: dishError } = await supabase
        .from("dishes")
        .select("restaurant_id")
        .eq("id", firstDishId)
        .maybeSingle();
      if (dishError || !dishRow?.restaurant_id) {
        throw new Error(dishError?.message ?? "Missing restaurant for order");
      }
      restaurantId = dishRow.restaurant_id;
    }

    const addressSnapshot = meta?.deliveryAddress
      ? [
          meta.deliveryAddress.line1,
          meta.deliveryAddress.line2,
          meta.deliveryAddress.city,
          meta.deliveryAddress.postalCode,
          meta.deliveryAddress.country,
        ]
          .filter(Boolean)
          .join(", ")
      : null;

    const { data: order, error: orderError } = await supabase
      .from("orders")
      .insert({
        user_id: userId,
        restaurant_id: restaurantId,
        status: "confirmed",
        subtotal_xaf: Math.round(cart.subtotal),
        delivery_fee_xaf: Math.round(cart.deliveryFee),
        service_fee_xaf: 0,
        discount_xaf: Math.round(cart.discount),
        total_xaf: Math.round(cart.total),
        delivery_address_id: meta?.deliveryAddressId ?? null,
        payment_method_id: meta?.paymentMethodId ?? null,
        delivery_address_snapshot: addressSnapshot,
      })
      .select(
        "id, status, total_xaf, created_at, restaurant_id, restaurants: restaurant_id (id, slug, name, description, image, rating, delivery_fee_xaf, delivery_time_min, delivery_time_max)"
      )
      .single();

    if (orderError || !order) throw new Error(orderError?.message ?? "Order failed");

    if (items.length > 0) {
      const orderItems = items.map((item) => ({
        order_id: order.id,
        dish_id: item.dish.id,
        dish_name_snapshot: item.dish.name,
        unit_price_xaf_snapshot: Math.round(item.dish.price),
        qty: item.quantity,
        options_summary: item.selectedOptions?.join(", ") ?? null,
        special_instructions: item.notes ?? null,
      }));
      const { error: itemsError } = await supabase.from("order_items").insert(orderItems);
      if (itemsError) throw new Error(itemsError.message);
    }

    await supabase.from("order_timeline_events").insert([
      {
        order_id: order.id,
        status: "confirmed",
        note: `Commande confirmée${
          meta?.paymentMethodLabel ? ` (${meta.paymentMethodLabel})` : ""
        }`,
        created_at: new Date().toISOString(),
      },
    ]);

    return {
      id: order.id,
      restaurant: mapRestaurant(order.restaurants),
      items,
      status: order.status,
      total: formatXaf(order.total_xaf),
      createdAt: order.created_at,
    } as Order;
  })();
}

export function fetchOrderTracking(id: string) {
  return (async () => {
    const mock = await maybeMockRequest<Order>(`/orders/${id}/tracking`);
    if (mock) return mock;

    const userId = await requireUserId();
    const { data, error } = await supabase
      .from("orders")
      .select(
        "id, status, total_xaf, created_at, rating, rating_comment, restaurant_id, restaurants: restaurant_id (id, slug, name, description, image, rating, delivery_fee_xaf, delivery_time_min, delivery_time_max), order_timeline_events (status, created_at)"
      )
      .eq("id", id)
      .eq("user_id", userId)
      .maybeSingle();
    if (error || !data) throw new Error(error?.message ?? "Order not found");

    return {
      id: data.id,
      restaurant: mapRestaurant(data.restaurants),
      items: [],
      status: data.status,
      total: formatXaf(data.total_xaf),
      createdAt: data.created_at,
      rating: data.rating ?? null,
      ratingComment: data.rating_comment ?? null,
      timeline:
        (data.order_timeline_events ?? [])
          .map((event) => ({
            status: event.status,
            timestamp: event.created_at,
          }))
          .sort(
            (a, b) =>
              new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime()
          ),
    } as Order;
  })();
}

export function rateOrder(id: string, rating: number, comment?: string) {
  return (async () => {
    const mock = await maybeMockRequest<void>(`/orders/${id}/rate`, {
      method: "POST",
      body: JSON.stringify({ rating, comment }),
    });
    if (mock !== null) return;

    const userId = await requireUserId();
    const { error } = await supabase
      .from("orders")
      .update({ rating, rating_comment: comment ?? null })
      .eq("id", id)
      .eq("user_id", userId);
    if (error) throw new Error(error.message);
  })();
}
