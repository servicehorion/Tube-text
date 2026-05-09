import type { Dish, Restaurant } from "../types/restaurant";
import { createStore } from "./createStore";
import * as favoritesService from "../services/favorites";

export type FavoritesState = {
  restaurants: Restaurant[];
  dishes: Dish[];
};

const initialState: FavoritesState = {
  restaurants: [],
  dishes: [],
};

export const favoritesStore = createStore<FavoritesState>(initialState);

export const favoritesActions = {
  setFavorites(restaurants: Restaurant[], dishes: Dish[]) {
    favoritesStore.setState({ restaurants, dishes });
  },
  async hydrate() {
    const data = await favoritesService.fetchFavorites();
    favoritesActions.setFavorites(data.restaurants, data.dishes);
  },
  async toggleRestaurant(restaurant: Restaurant) {
    const state = favoritesStore.getState();
    const exists = state.restaurants.some((r) => r.id === restaurant.id);
    if (exists) {
      await favoritesService.removeFavorite(restaurant.id);
    } else {
      await favoritesService.addFavorite({ type: "restaurant", id: restaurant.id });
    }
    await favoritesActions.hydrate();
  },
  async toggleDish(dish: Dish) {
    const state = favoritesStore.getState();
    const exists = state.dishes.some((d) => d.id === dish.id);
    if (exists) {
      await favoritesService.removeFavorite(dish.id);
    } else {
      await favoritesService.addFavorite({ type: "dish", id: dish.id });
    }
    await favoritesActions.hydrate();
  },
};
