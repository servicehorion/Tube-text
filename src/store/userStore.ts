import type { Address, UserPreferences, UserProfile } from "../types/user";
import { createStore } from "./createStore";
import * as userService from "../services/user";

export type UserState = {
  profile: UserProfile | null;
  addresses: Address[];
  preferences: UserPreferences | null;
};

const initialState: UserState = {
  profile: null,
  addresses: [],
  preferences: null,
};

export const userStore = createStore<UserState>(initialState);

export const userActions = {
  setProfile(profile: UserProfile) {
    userStore.setState({ profile });
  },
  setAddresses(addresses: Address[]) {
    userStore.setState({ addresses });
  },
  setPreferences(preferences: UserPreferences) {
    userStore.setState({ preferences });
  },
  async hydrate() {
    try {
      const profile = await userService.fetchMe();
      userActions.setProfile(profile);
      const addresses = await userService.fetchAddresses();
      userActions.setAddresses(addresses);
      const preferences = await userService.fetchPreferences();
      userActions.setPreferences(preferences);
    } catch {
      // leave default empty state when unauthenticated
    }
  },
  async updateProfile(payload: Partial<UserProfile>) {
    const profile = await userService.updateMe(payload);
    userActions.setProfile(profile);
  },
};
