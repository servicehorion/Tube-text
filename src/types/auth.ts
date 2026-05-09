import type { UserProfile } from "./user";

export type AuthSession = {
  accessToken: string;
  refreshToken?: string;
  expiresAt?: string;
};

export type AuthResponse = {
  session: AuthSession;
  user: UserProfile;
};

export type LoginPayload = {
  email: string;
  password: string;
};

export type SignupPayload = {
  email: string;
  password: string;
  fullName: string;
  phone?: string;
};
