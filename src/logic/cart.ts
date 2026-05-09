import type { Cart, CartItem, Promo } from "../types/cart";

export function calculateCart(
  items: CartItem[],
  deliveryFee: number,
  promo?: Promo
): Cart {
  const subtotal = items.reduce(
    (sum, item) => sum + item.dish.price * item.quantity,
    0
  );
  let discount = 0;
  if (promo?.discountAmount) {
    discount = promo.discountAmount;
  } else if (promo?.discountPercent) {
    discount = (subtotal * promo.discountPercent) / 100;
  }
  const total = Math.max(0, subtotal + deliveryFee - discount);
  return {
    items,
    subtotal,
    deliveryFee,
    discount,
    total,
    promo,
  };
}
