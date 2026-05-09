export type Listener = () => void;

export type StoreApi<T> = {
  getState: () => T;
  setState: (updater: Partial<T> | ((prev: T) => T)) => void;
  subscribe: (listener: Listener) => () => void;
};

export function createStore<T extends object>(initialState: T): StoreApi<T> {
  let state = { ...initialState };
  const listeners = new Set<Listener>();

  const getState = () => state;

  const setState: StoreApi<T>["setState"] = (updater) => {
    const nextState =
      typeof updater === "function"
        ? (updater as (prev: T) => T)(state)
        : { ...state, ...updater };
    state = nextState;
    for (const listener of listeners) listener();
  };

  const subscribe = (listener: Listener) => {
    listeners.add(listener);
    return () => {
      listeners.delete(listener);
    };
  };

  return { getState, setState, subscribe };
}
