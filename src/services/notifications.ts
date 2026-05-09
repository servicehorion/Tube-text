import { supabase } from "./supabaseClient";
import { maybeMockRequest, requireUserId } from "./supabaseHelpers";

export type NotificationPrefs = {
  orderUpdates: boolean;
  deliveryTracking: boolean;
  promos: boolean;
  appNews: boolean;
  newsletter: boolean;
};

export type NotificationItem = {
  id: string;
  title: string;
  body?: string | null;
  type: string;
  isRead: boolean;
  createdAt: string;
  actionUrl?: string | null;
};

const defaultPrefs: NotificationPrefs = {
  orderUpdates: true,
  deliveryTracking: true,
  promos: true,
  appNews: false,
  newsletter: false,
};

type NotificationPrefsRow = {
  user_id: string;
  order_updates: boolean;
  delivery_tracking: boolean;
  promos: boolean;
  app_news: boolean;
  newsletter: boolean;
  updated_at: string;
};

function notificationPrefsTable() {
  return supabase.from("notification_prefs") as unknown as {
    select: (columns: string) => {
      eq: (column: string, value: string) => {
        maybeSingle: () => Promise<{ data: NotificationPrefsRow | null; error: { message: string } | null }>;
      };
    };
    upsert: (
      payload: Partial<NotificationPrefsRow> | Partial<NotificationPrefsRow>[]
    ) => Promise<{ error: { message: string } | null }>;
  };
}

export function fetchNotificationPrefs() {
  return (async () => {
    const mock = await maybeMockRequest<NotificationPrefs>("/notifications/prefs");
    if (mock) return mock;

    let userId: string;
    try {
      userId = await requireUserId();
    } catch {
      return defaultPrefs;
    }

    const { data, error } = await notificationPrefsTable()
      .select("user_id, order_updates, delivery_tracking, promos, app_news, newsletter, updated_at")
      .eq("user_id", userId)
      .maybeSingle();

    if (error || !data) {
      return defaultPrefs;
    }

    return {
      orderUpdates: data.order_updates,
      deliveryTracking: data.delivery_tracking,
      promos: data.promos,
      appNews: data.app_news,
      newsletter: data.newsletter,
    };
  })();
}

export function updateNotificationPrefs(payload: NotificationPrefs) {
  return (async () => {
    const mock = await maybeMockRequest<void>("/notifications/prefs", {
      method: "PUT",
      body: JSON.stringify(payload),
    });
    if (mock !== null) return;

    const userId = await requireUserId();
    const { error } = await notificationPrefsTable().upsert({
      user_id: userId,
      order_updates: payload.orderUpdates,
      delivery_tracking: payload.deliveryTracking,
      promos: payload.promos,
      app_news: payload.appNews,
      newsletter: payload.newsletter,
      updated_at: new Date().toISOString(),
    });

    if (error) {
      throw new Error(error.message);
    }
  })();
}

export function fetchNotifications() {
  return (async () => {
    const mock = await maybeMockRequest<NotificationItem[]>("/notifications");
    if (mock) return mock;

    let userId: string;
    try {
      userId = await requireUserId();
    } catch {
      return [];
    }

    const { data, error } = await supabase
      .from("notifications")
      .select("id, title, body, type, is_read, created_at, action_url")
      .eq("user_id", userId)
      .order("created_at", { ascending: false });
    if (error) throw new Error(error.message);

    return (
      data?.map((row) => ({
        id: row.id,
        title: row.title,
        body: row.body,
        type: row.type,
        isRead: row.is_read,
        createdAt: row.created_at,
        actionUrl: row.action_url,
      })) ?? []
    );
  })();
}

export function markNotificationRead(id: string) {
  return (async () => {
    const mock = await maybeMockRequest<void>(`/notifications/${id}/read`, {
      method: "POST",
    });
    if (mock !== null) return;

    const { error } = await supabase
      .from("notifications")
      .update({ is_read: true })
      .eq("id", id);
    if (error) throw new Error(error.message);
  })();
}
