import { calculateCart } from "../logic/cart";
import type { Cart, CartItem, Promo } from "../types/cart";
import type { Order } from "../types/order";
import type { PaymentMethod } from "../types/payment";
import type { UserProfile } from "../types/user";
import {
  categories,
  defaultUser,
  dishes,
  menusByRestaurant,
  restaurants,
  sampleOrders,
} from "../data/mockData";
import { readStorage, removeStorage, writeStorage } from "./storage";

const STORAGE_KEYS = {
  cart: "miam_yum_cart",
  favorites: "miam_yum_favorites",
  orders: "miam_yum_orders",
  user: "miam_yum_user",
  wallet: "miam_yum_wallet",
};

type FavoritesState = {
  restaurantIds: string[];
  dishIds: string[];
};

function getFavorites(): FavoritesState {
  return readStorage<FavoritesState>(STORAGE_KEYS.favorites, {
    restaurantIds: [],
    dishIds: [],
  });
}

function setFavorites(next: FavoritesState) {
  writeStorage(STORAGE_KEYS.favorites, next);
}

function getOrders(): Order[] {
  return readStorage<Order[]>(STORAGE_KEYS.orders, sampleOrders);
}

function setOrders(next: Order[]) {
  writeStorage(STORAGE_KEYS.orders, next);
}

function getUser(): UserProfile {
  return readStorage<UserProfile>(STORAGE_KEYS.user, defaultUser);
}

function setUser(next: UserProfile) {
  writeStorage(STORAGE_KEYS.user, next);
}

function getCart(): Cart {
  const stored = readStorage<Cart | null>(STORAGE_KEYS.cart, null);
  if (stored) return stored;
  return calculateCart([], 0);
}

function setCart(next: Cart) {
  writeStorage(STORAGE_KEYS.cart, next);
}

function parseBody(options?: RequestInit) {
  try {
    if (!options?.body) return null;
    if (typeof options.body === "string") return JSON.parse(options.body);
    return options.body;
  } catch {
    return null;
  }
}

type MockOk = { ok: true; data: unknown };
type MockErr = { ok: false; status: number; message: string };

function buildResponse(data: unknown): MockOk {
  return { ok: true, data };
}

function buildError(status: number, message: string): MockErr {
  return { ok: false, status, message };
}

export async function mockRequest(path: string, options?: RequestInit) {
  const method = (options?.method ?? "GET").toUpperCase();
  const [basePath, queryString] = path.split("?");
  const params = new URLSearchParams(queryString ?? "");

  if (basePath === "/categories" && method === "GET") {
    return buildResponse(categories);
  }

  if (basePath === "/restaurants" && method === "GET") {
    const q = (params.get("q") ?? "").toLowerCase();
    const tag = params.get("tag");
    const filtered = restaurants.filter((restaurant) => {
      const matchesQuery =
        !q ||
        restaurant.name.toLowerCase().includes(q) ||
        (restaurant.description ?? "").toLowerCase().includes(q);
      const matchesTag = !tag || restaurant.categories?.some((category) => category.id === tag);
      return matchesQuery && matchesTag;
    });
    return buildResponse(filtered);
  }

  if (basePath?.startsWith("/restaurants/") && method === "GET") {
    const parts = basePath.split("/");
    const slug = parts[2];
    if (parts.length === 3) {
      const restaurant = restaurants.find((row) => row.slug === slug);
      if (!restaurant) return buildError(404, "Restaurant not found");
      return buildResponse(restaurant);
    }
    if (parts.length === 4 && parts[3] === "menu") {
      return buildResponse(menusByRestaurant[slug] ?? []);
    }
  }

  if (basePath?.startsWith("/dishes/") && method === "GET") {
    const id = basePath.split("/")[2];
    const dish = dishes.find((row) => row.id === id);
    if (!dish) return buildError(404, "Dish not found");
    return buildResponse(dish);
  }

  if (basePath === "/cart") {
    if (method === "GET") return buildResponse(getCart());
    if (method === "DELETE") {
      removeStorage(STORAGE_KEYS.cart);
      return buildResponse(calculateCart([], 0));
    }
    if (method === "POST") {
      const body = parseBody(options) as Partial<Cart> & {
        items?: CartItem[];
        promo?: Promo;
        deliveryFee?: number;
      };
      const current = getCart();
      const items = body?.items ?? current.items;
      const deliveryFee = body?.deliveryFee ?? current.deliveryFee ?? 0;
      const promo = body?.promo ?? current.promo;
      const next = calculateCart(items, deliveryFee, promo);
      setCart(next);
      return buildResponse(next);
    }
  }

  if (basePath === "/favorites") {
    if (method === "GET") {
      const fav = getFavorites();
      return buildResponse({
        restaurants: restaurants.filter((row) => fav.restaurantIds.includes(row.id)),
        dishes: dishes.filter((row) => fav.dishIds.includes(row.id)),
      });
    }
    if (method === "POST") {
      const body = parseBody(options) as { type: "restaurant" | "dish"; id: string };
      const fav = getFavorites();
      if (body.type === "restaurant" && !fav.restaurantIds.includes(body.id)) {
        fav.restaurantIds.push(body.id);
      }
      if (body.type === "dish" && !fav.dishIds.includes(body.id)) {
        fav.dishIds.push(body.id);
      }
      setFavorites(fav);
      return buildResponse({ ok: true });
    }
  }

  if (basePath?.startsWith("/favorites/") && method === "DELETE") {
    const id = basePath.split("/")[2];
    const fav = getFavorites();
    fav.restaurantIds = fav.restaurantIds.filter((restaurantId) => restaurantId !== id);
    fav.dishIds = fav.dishIds.filter((dishId) => dishId !== id);
    setFavorites(fav);
    return buildResponse({ ok: true });
  }

  if (basePath === "/orders") {
    if (method === "GET") return buildResponse(getOrders());
    if (method === "POST") {
      const body = parseBody(options) as Partial<Order>;
      const orders = getOrders();
      const next: Order = {
        id: `order-${orders.length + 1}`,
        restaurant: body.restaurant ?? restaurants[0],
        items: body.items ?? [],
        status: "pending",
        total: body.total ?? 0,
        createdAt: new Date().toISOString(),
        timeline: [{ status: "pending", timestamp: new Date().toISOString() }],
      };
      orders.unshift(next);
      setOrders(orders);
      return buildResponse(next);
    }
  }

  if (basePath?.startsWith("/orders/")) {
    const parts = basePath.split("/");
    const id = parts[2];
    const orders = getOrders();
    const order = orders.find((row) => row.id === id);
    if (!order) return buildError(404, "Order not found");

    if (parts.length === 3 && method === "GET") return buildResponse(order);
    if (parts.length === 4 && parts[3] === "tracking" && method === "GET") return buildResponse(order);
    if (parts.length === 4 && parts[3] === "rate" && method === "POST") {
      return buildResponse({ ok: true });
    }
  }

  if (basePath === "/auth/login" && method === "POST") {
    const user = getUser();
    return buildResponse({
      session: { accessToken: "mock-token", refreshToken: "mock-refresh" },
      user,
    });
  }
  if (basePath === "/auth/signup" && method === "POST") {
    const body = parseBody(options) as Partial<UserProfile> & { email?: string };
    const current = getUser();
    const user = { ...current, ...body, email: body.email ?? current.email };
    setUser(user);
    return buildResponse({
      session: { accessToken: "mock-token", refreshToken: "mock-refresh" },
      user,
    });
  }
  if (basePath === "/auth/logout" && method === "POST") return buildResponse({ ok: true });
  if (basePath === "/auth/refresh" && method === "POST") {
    const user = getUser();
    return buildResponse({
      session: { accessToken: "mock-token-2", refreshToken: "mock-refresh" },
      user,
    });
  }

  if (basePath === "/user/me") {
    if (method === "GET") return buildResponse(getUser());
    if (method === "PUT") {
      const body = parseBody(options) as Partial<UserProfile>;
      const next = { ...getUser(), ...body };
      setUser(next);
      return buildResponse(next);
    }
  }

  if (basePath === "/user/addresses") {
    const user = getUser();
    if (method === "GET") return buildResponse(user.addresses ?? []);
    if (method === "POST") {
      const body = parseBody(options) as NonNullable<UserProfile["addresses"]>[number];
      const nextAddresses = [...(user.addresses ?? []), body];
      setUser({ ...user, addresses: nextAddresses });
      return buildResponse(body);
    }
  }

  if (basePath?.startsWith("/user/addresses/") && method === "DELETE") {
    const id = basePath.split("/")[3];
    const user = getUser();
    const nextAddresses = (user.addresses ?? []).filter((address) => address.id !== id);
    setUser({ ...user, addresses: nextAddresses });
    return buildResponse({ ok: true });
  }

  if (basePath === "/payments/methods" && method === "GET") {
    const methods: PaymentMethod[] = [
      { id: "pm-1", type: "card", last4: "4242", isDefault: true },
      { id: "pm-2", type: "momo", label: "MTN MoMo" },
    ];
    return buildResponse(methods);
  }

  if (basePath === "/payments/intent" && method === "POST") {
    return buildResponse({
      id: "pi-1",
      amount: 0,
      currency: "EUR",
      status: "succeeded",
    });
  }

  if (basePath === "/wallet" && method === "GET") {
    const wallet = readStorage(STORAGE_KEYS.wallet, { balance: 124.5, currency: "EUR" });
    return buildResponse(wallet);
  }
  if (basePath === "/wallet/transfer" && method === "POST") return buildResponse({ ok: true });
  if (basePath === "/wallet/request" && method === "POST") return buildResponse({ ok: true });

  if (basePath === "/support/faq" && method === "GET") {
    return buildResponse([
      { id: "faq-1", question: "Comment commander ?", answer: "Choisissez un plat et validez." },
      { id: "faq-2", question: "Comment payer ?", answer: "Carte ou mobile money." },
    ]);
  }
  if (basePath === "/support/tickets" && method === "POST") return buildResponse({ ok: true });

  return buildError(404, "Not found");
}
