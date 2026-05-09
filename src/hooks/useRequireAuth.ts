import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "./useAuth";
import { authActions } from "../store/authStore";

export function useRequireAuth() {
  const router = useRouter();
  const { session } = useAuth();

  useEffect(() => {
    authActions.hydrate();
  }, []);

  useEffect(() => {
    if (!session) {
      router.push("/auth/login");
    }
  }, [session, router]);
}
