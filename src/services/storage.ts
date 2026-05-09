type StorageValue = string | number | boolean | object | null;

const memoryStore = new Map<string, StorageValue>();

function isBrowser() {
  return typeof window !== "undefined" && typeof window.localStorage !== "undefined";
}

export function readStorage<T>(key: string, fallback: T): T {
  try {
    if (isBrowser()) {
      const raw = window.localStorage.getItem(key);
      return raw ? (JSON.parse(raw) as T) : fallback;
    }
    return (memoryStore.get(key) as T) ?? fallback;
  } catch {
    return fallback;
  }
}

export function writeStorage<T extends StorageValue>(key: string, value: T) {
  try {
    if (isBrowser()) {
      window.localStorage.setItem(key, JSON.stringify(value));
      return;
    }
    memoryStore.set(key, value);
  } catch {
    // ignore storage failures
  }
}

export function removeStorage(key: string) {
  try {
    if (isBrowser()) {
      window.localStorage.removeItem(key);
      return;
    }
    memoryStore.delete(key);
  } catch {
    // ignore
  }
}
