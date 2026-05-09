import { useStore } from "./useStore";
import { ordersStore } from "../store/ordersStore";

export function useOrders() {
  return useStore(ordersStore, (state) => state);
}
