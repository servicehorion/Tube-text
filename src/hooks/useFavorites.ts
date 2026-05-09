import { useStore } from "./useStore";
import { favoritesStore } from "../store/favoritesStore";

export function useFavorites() {
  return useStore(favoritesStore, (state) => state);
}
