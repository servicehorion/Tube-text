"use client";

import { usePathname, useRouter } from "next/navigation";
import { useEffect } from "react";
import { authActions, authStore } from "../../store/authStore";
import { supabase } from "../../services/supabaseClient";

const PUBLIC_PATHS = new Set([
  "/welcome",
  "/auth/login",
  "/auth/signup",
  "/auth/forgot-password",
  "/onboarding/permissions",
  "/onboarding/address",
]);

export default function AuthGate({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();

  useEffect(() => {
    authActions.hydrate();
    const { data } = supabase.auth.onAuthStateChange((_, session) => {
      if (session?.user) {
        authActions.setSession(
          {
            accessToken: session.access_token,
            refreshToken: session.refresh_token,
            expiresAt: session.expires_at ? String(session.expires_at) : undefined,
          },
          {
            id: session.user.id,
            fullName: (session.user.user_metadata?.full_name as string | undefined) ?? "",
            email: session.user.email ?? "",
            phone: session.user.phone ?? undefined,
          }
        );
      } else {
        authActions.clearSession();
      }
    });

    return () => {
      data.subscription.unsubscribe();
    };
  }, []);

  useEffect(() => {
    if (!pathname || PUBLIC_PATHS.has(pathname)) return;

    const { session } = authStore.getState();
    if (session?.accessToken) return;

    supabase.auth.getSession().then(({ data }) => {
      if (!data.session) {
        router.replace("/welcome");
      }
    });
  }, [pathname, router]);

  return children;
}
