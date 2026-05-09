import type { CartItem } from "./cart";
import type { Restaurant } from "./restaurant";

export type OrderStatus =
  | "pending"
  | "confirmed"
  | "preparing"
  | "on_the_way"
  | "delivered"
  | "cancelled";

export type OrderTimelineEvent = {
  status: OrderStatus;
  timestamp: string;
  label?: string;
};

export type Order = {
  id: string;
  restaurant: Restaurant;
  items: CartItem[];
  status: OrderStatus;
  total: number;
  createdAt: string;
  rating?: number | null;
  ratingComment?: string | null;
  timeline?: OrderTimelineEvent[];
};
