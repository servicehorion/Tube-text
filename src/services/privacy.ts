import { supabase } from "./supabaseClient";
import { maybeMockRequest, requireUserId } from "./supabaseHelpers";

export type PrivacySettings = {
  personalization: boolean;
  analytics: boolean;
  marketing: boolean;
  visibility: "all" | "friends" | "private";
};

const defaultPrivacySettings: PrivacySettings = {
  personalization: true,
  analytics: true,
  marketing: false,
  visibility: "all",
};

type PrivacyRow = {
  user_id: string;
  personalization: boolean;
  analytics: boolean;
  marketing: boolean;
  visibility: PrivacySettings["visibility"];
  updated_at: string;
};

function privacyTable() {
  return supabase.from("user_privacy_settings") as unknown as {
    select: (columns: string) => {
      eq: (column: string, value: string) => {
        maybeSingle: () => Promise<{ data: PrivacyRow | null; error: { message: string } | null }>;
      };
    };
    upsert: (
      payload: Partial<PrivacyRow> | Partial<PrivacyRow>[]
    ) => Promise<{ error: { message: string } | null }>;
  };
}

export function fetchPrivacySettings() {
  return (async () => {
    const mock = await maybeMockRequest<PrivacySettings>("/privacy");
    if (mock) return mock;

    let userId: string;
    try {
      userId = await requireUserId();
    } catch {
      return defaultPrivacySettings;
    }

    const { data, error } = await privacyTable()
      .select("user_id, personalization, analytics, marketing, visibility, updated_at")
      .eq("user_id", userId)
      .maybeSingle();

    if (error || !data) {
      return defaultPrivacySettings;
    }

    return {
      personalization: data.personalization,
      analytics: data.analytics,
      marketing: data.marketing,
      visibility: data.visibility,
    };
  })();
}

export function updatePrivacySettings(payload: PrivacySettings) {
  return (async () => {
    const mock = await maybeMockRequest<void>("/privacy", {
      method: "PUT",
      body: JSON.stringify(payload),
    });
    if (mock !== null) return;

    const userId = await requireUserId();
    const { error } = await privacyTable().upsert({
      user_id: userId,
      personalization: payload.personalization,
      analytics: payload.analytics,
      marketing: payload.marketing,
      visibility: payload.visibility,
      updated_at: new Date().toISOString(),
    });

    if (error) {
      throw new Error(error.message);
    }
  })();
}

export function clearHistory() {
  return (async () => {
    const mock = await maybeMockRequest<void>("/privacy/clear-history", {
      method: "POST",
    });
    if (mock !== null) return;

    const userId = await requireUserId();
    const { data: orders, error: ordersError } = await supabase
      .from("orders")
      .select("id")
      .eq("user_id", userId);

    if (ordersError) {
      throw new Error(ordersError.message);
    }

    const orderIds = orders?.map((order) => order.id) ?? [];
    if (orderIds.length > 0) {
      const { error: itemsError } = await supabase
        .from("order_items")
        .delete()
        .in("order_id", orderIds);
      if (itemsError) {
        throw new Error(itemsError.message);
      }
    }

    const [ordersDelete, notificationsDelete] = await Promise.all([
      supabase.from("orders").delete().eq("user_id", userId),
      supabase.from("notifications").delete().eq("user_id", userId),
    ]);

    if (ordersDelete.error) {
      throw new Error(ordersDelete.error.message);
    }
    if (notificationsDelete.error) {
      throw new Error(notificationsDelete.error.message);
    }
  })();
}

export function exportUserData() {
  return (async () => {
    const userId = await requireUserId();
    const [profile, addresses, orders, notifications, wallet] = await Promise.all([
      supabase
        .from("profiles")
        .select("id, full_name, email, phone, avatar_url, birth_date, loyalty_points, loyalty_tier")
        .eq("id", userId)
        .maybeSingle(),
      supabase
        .from("addresses")
        .select("id, label, full_address, line1, line2, city, postal_code, country, is_default")
        .eq("user_id", userId),
      supabase
        .from("orders")
        .select("id, status, total_xaf, created_at, updated_at")
        .eq("user_id", userId)
        .order("created_at", { ascending: false }),
      supabase
        .from("notifications")
        .select("id, type, title, body, is_read, created_at")
        .eq("user_id", userId)
        .order("created_at", { ascending: false }),
      supabase
        .from("wallet_transactions")
        .select("id, label, amount_xaf, type, created_at")
        .eq("user_id", userId)
        .order("created_at", { ascending: false }),
    ]);

    const firstError =
      profile.error ??
      addresses.error ??
      orders.error ??
      notifications.error ??
      wallet.error;

    if (firstError) {
      throw new Error(firstError.message);
    }

    return {
      exportedAt: new Date().toISOString(),
      profile: profile.data,
      addresses: addresses.data ?? [],
      orders: orders.data ?? [],
      notifications: notifications.data ?? [],
      walletTransactions: wallet.data ?? [],
    };
  })();
}
