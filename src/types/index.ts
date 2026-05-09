// Types applicatifs Miam-Yum — dérivés du schéma Supabase
// Pour les types bas-niveau (Row/Insert/Update), importer depuis @/types/database

import type { Tables, Enums } from "@/types/database";

// ─── Entités principales (alias des Row Supabase) ─────────────────────────────

export type Restaurant = Tables<"restaurants">;
export type Dish = Tables<"dishes">;
export type Order = Tables<"orders">;
export type OrderItem = Tables<"order_items">;
export type Profile = Tables<"profiles">;
export type Address = Tables<"addresses">;
export type PaymentMethod = Tables<"payment_methods">;
export type CartItem = Tables<"cart_items">;
export type Notification = Tables<"notifications">;
export type WalletTransaction = Tables<"wallet_transactions">;
export type OrderTimelineEvent = Tables<"order_timeline_events">;

// ─── Enums ────────────────────────────────────────────────────────────────────

export type OrderStatus = Enums<"order_status">;
export type PaymentMethodType = Enums<"payment_method_type">;
export type WalletTxType = Enums<"wallet_tx_type">;

// ─── Statut commande — libellés français ─────────────────────────────────────

export const ORDER_STATUS_LABELS: Record<OrderStatus, string> = {
  pending: "En attente",
  confirmed: "Confirmée",
  preparing: "En préparation",
  on_the_way: "En livraison",
  delivered: "Livrée",
  cancelled: "Annulée",
};

// ─── Types composites (jointures fréquentes) ──────────────────────────────────

export type RestaurantWithDishes = Restaurant & {
  dishes: Dish[];
};

export type OrderWithItems = Order & {
  order_items: OrderItem[];
  restaurant: Pick<Restaurant, "id" | "name" | "slug" | "image">;
};

export type CartItemWithDish = CartItem & {
  dish: Pick<Dish, "id" | "name" | "image" | "price_xaf" | "section">;
};

// ─── Vue wallet_balance ───────────────────────────────────────────────────────

export type WalletBalance = {
  user_id: string | null;
  balance_xaf: number | null;
  currency: string | null;
  transaction_count: number | null;
  last_transaction_at: string | null;
};
