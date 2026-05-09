import type { Cart, CartItem, Promo } from "../types/cart";
import { createStore } from "./createStore";
import { calculateCart } from "../logic/cart";
import * as cartService from "../services/cart";

export type CartState = {
  cart: Cart | null;
  status: "idle" | "loading" | "error";
};

const initialState: CartState = {
  cart: null,
  status: "idle",
};

export const cartStore = createStore<CartState>(initialState);

export const cartActions = {
  setCart(cart: Cart) {
    cartStore.setState({ cart, status: "idle" });
  },
  setStatus(status: CartState["status"]) {
    cartStore.setState({ status });
  },
  clearCart() {
    cartStore.setState({ cart: null, status: "idle" });
    void cartService.clearCart().catch(() => {
      // ignore when user is not authenticated yet
    });
  },
  async hydrate() {
    cartActions.setStatus("loading");
    try {
      const cart = await cartService.fetchCart();
      cartActions.setCart(cart);
    } catch {
      cartStore.setState({ cart: null, status: "idle" });
    }
  },
  async addItem(item: CartItem, deliveryFee = 0) {
    const current = cartStore.getState().cart ?? calculateCart([], deliveryFee);
    const existing = current.items.find((i) => sameCartConfig(i, item));
    const items = existing
      ? current.items.map((i) =>
          sameCartConfig(i, item)
            ? { ...i, quantity: i.quantity + item.quantity }
            : i
        )
      : [...current.items, item];
    const next = calculateCart(items, deliveryFee, current.promo);
    cartActions.setCart(next);
    await cartService.updateCart(next);
  },
  async updateQuantity(itemKey: string, quantity: number) {
    const current = cartStore.getState().cart;
    if (!current) return;
    const items = current.items
      .map((i) => (toCartItemKey(i) === itemKey ? { ...i, quantity } : i))
      .filter((i) => i.quantity > 0);
    const next = calculateCart(items, current.deliveryFee, current.promo);
    cartActions.setCart(next);
    await cartService.updateCart(next);
  },
  async removeItem(itemKey: string) {
    const current = cartStore.getState().cart;
    if (!current) return;
    const items = current.items.filter((i) => toCartItemKey(i) !== itemKey);
    const next = calculateCart(items, current.deliveryFee, current.promo);
    cartActions.setCart(next);
    await cartService.updateCart(next);
  },
  async applyPromo(promo: Promo) {
    const current = cartStore.getState().cart;
    if (!current) return;
    const next = calculateCart(current.items, current.deliveryFee, promo);
    cartActions.setCart(next);
    await cartService.updateCart(next);
  },
};

export function toCartItemKey(item: CartItem): string {
  if (item.id) return item.id;
  const options = [...(item.selectedOptions ?? [])].sort().join("|");
  return `${item.dish.id}::${options}::${item.notes ?? ""}`;
}

function sameCartConfig(a: CartItem, b: CartItem): boolean {
  return (
    a.dish.id === b.dish.id &&
    (a.notes ?? "") === (b.notes ?? "") &&
    [...(a.selectedOptions ?? [])].sort().join("|") ===
      [...(b.selectedOptions ?? [])].sort().join("|")
  );
}
