export {};

const ensure = (condition: unknown, message: string) => {
  if (!condition) throw new Error(message);
};

process.env.NEXT_PUBLIC_DB_MODE = "mock";
process.env.NEXT_PUBLIC_SUPABASE_URL = "http://localhost";
process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY = "test-key";

async function main() {
  const restaurantsService = await import("../src/services/restaurants");
  const cartService = await import("../src/services/cart");
  const ordersService = await import("../src/services/orders");
  const favoritesService = await import("../src/services/favorites");
  const paymentsService = await import("../src/services/payments");
  const userService = await import("../src/services/user");
  const walletService = await import("../src/services/wallet");
  const mockData = await import("../src/data/mockData");

  const restaurants = await restaurantsService.fetchRestaurants();
  ensure(restaurants.length > 0, "No restaurants returned");

  const categories = await restaurantsService.fetchCategories();
  ensure(categories.length > 0, "No categories returned");

  const dish = mockData.dishes[0];
  ensure(dish, "No mock dish available");

  const cart = await cartService.fetchCart();
  ensure(Array.isArray(cart.items), "Cart items missing");

  const updated = await cartService.updateCart({
    items: [{ dish, quantity: 2 }],
    deliveryFee: 500,
  });
  ensure(updated.items.length === 1, "Cart update failed");

  const favInitial = await favoritesService.fetchFavorites();
  await favoritesService.addFavorite({ type: "restaurant", id: restaurants[0].id });
  const favAfter = await favoritesService.fetchFavorites();
  ensure(
    favAfter.restaurants.length >= favInitial.restaurants.length,
    "Favorite add failed"
  );

  const order = await ordersService.createOrder({
    restaurant: restaurants[0],
    items: [{ dish, quantity: 1 }],
    total: dish.price,
  });
  ensure(order.id, "Order create failed");

  const orders = await ordersService.fetchOrders();
  ensure(orders.length > 0, "Orders fetch failed");

  const methods = await paymentsService.fetchPaymentMethods();
  ensure(methods.length > 0, "Payment methods empty");

  const user = await userService.fetchMe();
  ensure(user.id, "User fetch failed");

  const wallet = await walletService.fetchWallet();
  ensure(typeof wallet.balance === "number", "Wallet balance invalid");

  console.log("CRUD mock tests: OK");
}

main().catch((err) => {
  console.error("CRUD mock tests: FAILED");
  console.error(err);
  process.exit(1);
});
