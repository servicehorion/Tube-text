"use client";

import { useEffect, useMemo, useState } from "react";
import { useAuth } from "./useAuth";
import { useStore } from "./useStore";
import { fetchNotifications } from "../services/notifications";
import { userActions, userStore } from "../store/userStore";

function buildAddressLine(input?: {
  line1?: string;
  line2?: string;
  city?: string;
  country?: string;
  label?: string;
}) {
  const parts = [input?.line1, input?.line2, input?.city].filter(Boolean);
  if (parts.length > 0) {
    return parts.join(", ");
  }
  if (input?.label) {
    return input.label;
  }
  return "Choisir une adresse";
}

export function useAppShellData() {
  const { user } = useAuth();
  const addresses = useStore(userStore, (state) => state.addresses);
  const profile = useStore(userStore, (state) => state.profile);
  const [notificationCount, setNotificationCount] = useState(0);

  useEffect(() => {
    if (!user?.id) return;
    void userActions.hydrate();
  }, [user?.id]);

  useEffect(() => {
    let active = true;

    async function loadNotifications() {
      if (!user?.id) {
        setNotificationCount(0);
        return;
      }

      try {
        const items = await fetchNotifications();
        if (!active) return;
        setNotificationCount(items.filter((item) => !item.isRead).length);
      } catch {
        if (active) setNotificationCount(0);
      }
    }

    void loadNotifications();
    return () => {
      active = false;
    };
  }, [user?.id]);

  const addressLine = useMemo(() => {
    const defaultAddress =
      addresses.find((address) => address.isDefault) ??
      addresses[0];
    return buildAddressLine(defaultAddress);
  }, [addresses]);

  return {
    addressLine,
    notificationCount,
    profileImage: user?.avatarUrl ?? profile?.avatarUrl,
  };
}
