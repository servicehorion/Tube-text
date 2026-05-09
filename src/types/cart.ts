import type { Dish } from "./restaurant";

export type CartItem = {
  id?: string;
  dish: Dish;
  quantity: number;
  notes?: string;
  selectedOptions?: string[];
};

export type Promo = {
  code: string;
  discountAmount?: number;
  discountPercent?: number;
};

export type Cart = {
  items: CartItem[];
  subtotal: number;
  deliveryFee: number;
  discount: number;
  total: number;
  promo?: Promo;
};
