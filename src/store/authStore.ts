import type { AuthSession } from "../types/auth";
import type { UserProfile } from "../types/user";
import { createStore } from "./createStore";
import * as authService from "../services/auth";
import { readStorage, writeStorage, removeStorage } from "../services/storage";

const AUTH_KEY = "miam_yum_auth";

export type AuthState = {
  session: AuthSession | null;
  user: UserProfile | null;
  status: "idle" | "loading" | "authenticated" | "error";
};

const initialState: AuthState = {
  session: null,
  user: null,
  status: "idle",
};

export const authStore = createStore<AuthState>(initialState);

export const authActions = {
  setSession(session: AuthSession, user: UserProfile) {
    authStore.setState({ session, user, status: "authenticated" });
    writeStorage(AUTH_KEY, { session, user });
  },
  clearSession() {
    authStore.setState({ session: null, user: null, status: "idle" });
    removeStorage(AUTH_KEY);
  },
  setStatus(status: AuthState["status"]) {
    authStore.setState({ status });
  },
  async login(email: string, password: string) {
    authActions.setStatus("loading");
    const data = await authService.login({ email, password });
    authActions.setSession(data.session, data.user);
    return data;
  },
  async signup(payload: { email: string; password: string; fullName: string; phone?: string }) {
    authActions.setStatus("loading");
    const data = await authService.signup(payload);
    if (data.session.accessToken) {
      authActions.setSession(data.session, data.user);
    } else {
      authStore.setState({ session: null, user: null, status: "idle" });
      removeStorage(AUTH_KEY);
    }
    return data;
  },
  async logout() {
    await authService.logout();
    authActions.clearSession();
  },
  async refresh() {
    authActions.setStatus("loading");
    const data = await authService.refreshSession();
    authActions.setSession(data.session, data.user);
    return data;
  },
  hydrate() {
    const stored = readStorage<{ session: AuthSession; user: UserProfile } | null>(AUTH_KEY, null);
    if (stored) {
      authStore.setState({ session: stored.session, user: stored.user, status: "authenticated" });
    }
  },
};
