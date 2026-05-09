import type { AuthResponse, AuthSession, LoginPayload, SignupPayload } from "../types/auth";
import type { UserProfile } from "../types/user";
import { supabase } from "./supabaseClient";

function mapSession(session: {
  access_token: string;
  refresh_token: string;
  expires_at?: number;
}): AuthSession {
  return {
    accessToken: session.access_token,
    refreshToken: session.refresh_token,
    expiresAt: session.expires_at ? String(session.expires_at) : undefined,
  };
}

function mapUser(user: {
  id: string;
  email?: string | null;
  phone?: string | null;
  user_metadata?: Record<string, unknown>;
}): UserProfile {
  const metadata = user.user_metadata ?? {};
  const fullName =
    (metadata["full_name"] as string | undefined) ||
    (metadata["fullName"] as string | undefined) ||
    "";

  return {
    id: user.id,
    fullName,
    email: user.email ?? "",
    phone: user.phone ?? undefined,
  };
}

export async function login(payload: LoginPayload): Promise<AuthResponse> {
  const { data, error } = await supabase.auth.signInWithPassword({
    email: payload.email,
    password: payload.password,
  });

  if (error || !data.session || !data.user) {
    throw new Error(error?.message ?? "Login failed");
  }

  return { session: mapSession(data.session), user: mapUser(data.user) };
}

export async function signup(payload: SignupPayload): Promise<AuthResponse> {
  const { data, error } = await supabase.auth.signUp({
    email: payload.email,
    password: payload.password,
    options: {
      data: {
        full_name: payload.fullName,
        phone: payload.phone,
      },
    },
  });

  if (error || !data.user) {
    throw new Error(error?.message ?? "Signup failed");
  }

  if (!data.session) {
    return {
      session: { accessToken: "", refreshToken: "", expiresAt: undefined },
      user: mapUser(data.user),
    };
  }

  return { session: mapSession(data.session), user: mapUser(data.user) };
}

export async function logout() {
  const { error } = await supabase.auth.signOut();
  if (error) throw new Error(error.message);
}

export async function refreshSession(): Promise<AuthResponse> {
  const { data, error } = await supabase.auth.getSession();
  if (error || !data.session || !data.session.user) {
    throw new Error(error?.message ?? "No active session");
  }

  return {
    session: mapSession(data.session),
    user: mapUser(data.session.user),
  };
}

export async function updatePassword(newPassword: string) {
  const { error } = await supabase.auth.updateUser({ password: newPassword });
  if (error) throw new Error(error.message);
}
