import { useSyncExternalStore } from "react";
import type { StoreApi } from "../store/createStore";

export function useStore<T, S>(store: StoreApi<T>, selector: (state: T) => S) {
  const getSnapshot = () => selector(store.getState());
  return useSyncExternalStore(store.subscribe, getSnapshot, getSnapshot);
}
