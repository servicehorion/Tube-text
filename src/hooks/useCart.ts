import { useStore } from "./useStore";
import { cartStore } from "../store/cartStore";

export function useCart() {
  return useStore(cartStore, (state) => state);
}
