import type { Address, UserPreferences, UserProfile } from "../types/user";
import { maybeMockRequest, requireUserId } from "./supabaseHelpers";
import { supabase } from "./supabaseClient";

export function fetchPreferences(): Promise<UserPreferences> {
  return (async () => {
    const mock = await maybeMockRequest<UserPreferences>("/user/preferences");
    if (mock) return mock;

    const userId = await requireUserId();
    const [{ data: notif }, { data: settings }] = await Promise.all([
      supabase
        .from("notification_prefs")
        .select("order_updates, promos, app_news")
        .eq("user_id", userId)
        .maybeSingle(),
      supabase.from("user_settings").select("language, theme").eq("user_id", userId).maybeSingle(),
    ]);

    const theme = settings?.theme === "dark" || settings?.theme === "light" ? settings.theme : "light";

    return {
      language: settings?.language ?? "fr",
      theme,
      pushNotifications: notif?.order_updates ?? true,
      marketingOptIn: notif?.promos ?? false,
    };
  })();
}

export function fetchMe() {
  return (async () => {
    const mock = await maybeMockRequest<UserProfile>("/user/me");
    if (mock) return mock;

    const userId = await requireUserId();
    const { data, error } = await supabase
      .from("profiles")
      .select("id, full_name, email, phone, avatar_url, birth_date")
      .eq("id", userId)
      .maybeSingle();
    if (error || !data) throw new Error(error?.message ?? "Profile not found");

    return {
      id: data.id,
      fullName: data.full_name ?? "",
      email: data.email ?? "",
      phone: data.phone ?? undefined,
      avatarUrl: data.avatar_url ?? undefined,
      birthDate: data.birth_date ?? undefined,
    };
  })();
}

export function updateMe(payload: Partial<UserProfile>) {
  return (async () => {
    const mock = await maybeMockRequest<UserProfile>("/user/me", {
      method: "PUT",
      body: JSON.stringify(payload),
    });
    if (mock) return mock;

    const userId = await requireUserId();
    const { data, error } = await supabase
      .from("profiles")
      .update({
        full_name: payload.fullName ?? null,
        email: payload.email ?? null,
        phone: payload.phone ?? null,
        avatar_url: payload.avatarUrl ?? null,
        birth_date: payload.birthDate ?? null,
      })
      .eq("id", userId)
      .select("id, full_name, email, phone, avatar_url, birth_date")
      .single();
    if (error || !data) throw new Error(error?.message ?? "Update failed");

    return {
      id: data.id,
      fullName: data.full_name ?? "",
      email: data.email ?? "",
      phone: data.phone ?? undefined,
      avatarUrl: data.avatar_url ?? undefined,
      birthDate: data.birth_date ?? undefined,
    };
  })();
}

export function updatePreferences(payload: UserPreferences) {
  return (async () => {
    const mock = await maybeMockRequest<UserPreferences>("/user/preferences", {
      method: "PUT",
      body: JSON.stringify(payload),
    });
    if (mock) return mock;

    const userId = await requireUserId();
    const { error: notifError } = await supabase.from("notification_prefs").upsert({
      user_id: userId,
      promos: payload.marketingOptIn ?? false,
      order_updates: payload.pushNotifications ?? false,
      app_news: payload.pushNotifications ?? false,
      updated_at: new Date().toISOString(),
    });
    if (notifError) throw new Error(notifError.message);

    const { error: settingsError } = await supabase.from("user_settings").upsert({
      user_id: userId,
      language: payload.language ?? "fr",
      theme: payload.theme ?? "light",
      updated_at: new Date().toISOString(),
    });
    if (settingsError) throw new Error(settingsError.message);

    return payload;
  })();
}

export function fetchAddresses() {
  return (async () => {
    const mock = await maybeMockRequest<Address[]>("/user/addresses");
    if (mock) return mock;

    const userId = await requireUserId();
    const { data, error } = await supabase
      .from("addresses")
      .select("id, label, line1, line2, city, postal_code, country, is_default, lat, lng")
      .eq("user_id", userId)
      .order("created_at", { ascending: false });
    if (error) throw new Error(error.message);

    return (data ?? []).map((row) => ({
      id: row.id,
      label: row.label ?? undefined,
      line1: row.line1 ?? "",
      line2: row.line2 ?? undefined,
      city: row.city ?? "",
      postalCode: row.postal_code ?? undefined,
      country: row.country ?? undefined,
      isDefault: row.is_default ?? undefined,
      lat: row.lat ?? undefined,
      lng: row.lng ?? undefined,
    }));
  })();
}

export function addAddress(payload: Address) {
  return (async () => {
    const mock = await maybeMockRequest<Address>("/user/addresses", {
      method: "POST",
      body: JSON.stringify(payload),
    });
    if (mock) return mock;

    const userId = await requireUserId();
    const fullAddress = [payload.line1, payload.line2, payload.city, payload.country]
      .filter(Boolean)
      .join(", ");
    const { data, error } = await supabase
      .from("addresses")
      .insert({
        user_id: userId,
        label: payload.label ?? "Adresse",
        full_address: fullAddress,
        line1: payload.line1,
        line2: payload.line2 ?? null,
        city: payload.city,
        postal_code: payload.postalCode ?? null,
        country: payload.country ?? "CM",
        is_default: payload.isDefault ?? false,
        lat: payload.lat ?? null,
        lng: payload.lng ?? null,
      })
      .select("id, label, line1, line2, city, postal_code, country, is_default, lat, lng")
      .single();
    if (error || !data) throw new Error(error?.message ?? "Address failed");

    return {
      id: data.id,
      label: data.label ?? undefined,
      line1: data.line1 ?? "",
      line2: data.line2 ?? undefined,
      city: data.city ?? "",
      postalCode: data.postal_code ?? undefined,
      country: data.country ?? undefined,
      isDefault: data.is_default ?? undefined,
      lat: data.lat ?? undefined,
      lng: data.lng ?? undefined,
    };
  })();
}

export function deleteAddress(id: string) {
  return (async () => {
    const mock = await maybeMockRequest<void>(`/user/addresses/${id}`, {
      method: "DELETE",
    });
    if (mock !== null) return;

    const userId = await requireUserId();
    const { error } = await supabase.from("addresses").delete().eq("id", id).eq("user_id", userId);
    if (error) throw new Error(error.message);
  })();
}
