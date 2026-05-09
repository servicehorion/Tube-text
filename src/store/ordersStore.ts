import type { Order } from "../types/order";
import type { Address } from "../types/user";
import { createStore } from "./createStore";
import * as ordersService from "../services/orders";

export type OrdersState = {
  orders: Order[];
  currentOrder: Order | null;
  status: "idle" | "loading" | "error";
};

const initialState: OrdersState = {
  orders: [],
  currentOrder: null,
  status: "idle",
};

export const ordersStore = createStore<OrdersState>(initialState);

export const ordersActions = {
  setOrders(orders: Order[]) {
    ordersStore.setState({ orders });
  },
  setCurrentOrder(order: Order | null) {
    ordersStore.setState({ currentOrder: order });
  },
  setStatus(status: OrdersState["status"]) {
    ordersStore.setState({ status });
  },
  async hydrate() {
    ordersActions.setStatus("loading");
    const orders = await ordersService.fetchOrders();
    ordersActions.setOrders(orders);
    ordersActions.setStatus("idle");
  },
  async create(
    order: Partial<Order>,
    meta?: {
      deliveryAddressId?: string | null;
      deliveryAddress?: Address | null;
      paymentMethodId?: string | null;
      paymentMethodLabel?: string | null;
    }
  ) {
    ordersActions.setStatus("loading");
    const created = await ordersService.createOrder(order, meta);
    ordersActions.setCurrentOrder(created);
    await ordersActions.hydrate();
    return created;
  },
  async track(id: string) {
    ordersActions.setStatus("loading");
    const order = await ordersService.fetchOrderTracking(id);
    ordersActions.setCurrentOrder(order);
    ordersActions.setStatus("idle");
    return order;
  },
  async rate(id: string, rating: number, comment?: string) {
    await ordersService.rateOrder(id, rating, comment);
  },
};
