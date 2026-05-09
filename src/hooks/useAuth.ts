import { useStore } from "./useStore";
import { authStore } from "../store/authStore";

export function useAuth() {
  return useStore(authStore, (state) => state);
}
