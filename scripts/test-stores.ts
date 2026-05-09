export {};

const ensure = (condition: unknown, message: string) => {
  if (!condition) throw new Error(message);
};

process.env.NEXT_PUBLIC_DB_MODE = "mock";
process.env.NEXT_PUBLIC_SUPABASE_URL = "http://localhost";
process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY = "test-key";

async function main() {
  const { cartActions, cartStore } = await import("../src/store/cartStore");
  const { ordersActions, ordersStore } = await import("../src/store/ordersStore");
  const { favoritesActions, favoritesStore } = await import("../src/store/favoritesStore");
  const { userActions, userStore } = await import("../src/store/userStore");
  const mockData = await import("../src/data/mockData");

  await cartActions.hydrate();
  const dish = mockData.dishes[0];
  await cartActions.addItem({ dish, quantity: 1 }, 500);
  ensure(cartStore.getState().cart?.items.length === 1, "Cart store add failed");

  await ordersActions.create({
    restaurant: mockData.restaurants[0],
    items: [{ dish, quantity: 1 }],
    total: dish.price,
  });
  ensure(ordersStore.getState().orders.length > 0, "Orders store create failed");

  await favoritesActions.toggleRestaurant(mockData.restaurants[0]);
  ensure(
    favoritesStore.getState().restaurants.length >= 1,
    "Favorites store toggle failed"
  );

  await userActions.hydrate();
  ensure(userStore.getState().profile?.id, "User store hydrate failed");

  console.log("Store action tests: OK");
}

main().catch((err) => {
  console.error("Store action tests: FAILED");
  console.error(err);
  process.exit(1);
});
