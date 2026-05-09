// Temporary compatibility shim used by auth.ts.
import type { UserProfile } from "../types/user";
import { supabase } from "./supabaseClient";

export async function getProfile(userId: string): Promise<UserProfile | null> {
  const { data, error } = await supabase.from("profiles").select("*").eq("id", userId).maybeSingle();

  if (error) throw new Error(error.message);
  if (!data) return null;

  return {
    id: data.id,
    fullName: data.full_name ?? "",
    email: data.email ?? "",
    phone: data.phone ?? undefined,
    avatarUrl: data.avatar_url ?? undefined,
    birthDate: data.birth_date ?? undefined,
  };
}

export async function upsertProfile(profile: UserProfile) {
  const { error } = await supabase.from("profiles").upsert({
    id: profile.id,
    full_name: profile.fullName,
    email: profile.email,
    phone: profile.phone ?? null,
    avatar_url: profile.avatarUrl ?? null,
    birth_date: profile.birthDate ?? null,
    updated_at: new Date().toISOString(),
  });
  if (error) throw new Error(error.message);
}
