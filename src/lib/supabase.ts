import { createClient } from "@supabase/supabase-js";
import type { Database } from "@/types/database";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;

// Client navigateur — singleton partagé côté client
export const supabase = createClient<Database>(supabaseUrl, supabaseAnonKey);

// Client serveur — à appeler dans les Server Components et Route Handlers
// Utilise la clé secrète pour contourner le RLS si nécessaire
export function createServerClient() {
  const serviceKey = process.env.SUPABASE_SECRET_KEY;
  if (!serviceKey) {
    throw new Error("SUPABASE_SECRET_KEY manquant dans les variables d'environnement");
  }
  return createClient<Database>(supabaseUrl, serviceKey, {
    auth: { persistSession: false },
  });
}
