import { createServerSupabase } from "./supabase-server";

export type Role = "ceo" | "cold_caller" | "developer";

export async function getCurrentUser() {
  const supabase = await createServerSupabase();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null;

  const { data: profile } = await supabase
    .from("users")
    .select("*")
    .eq("id", user.id)
    .single();

  return {
    id: user.id,
    email: user.email,
    name: profile?.name || user.user_metadata?.name || "User",
    role: (profile?.role || user.user_metadata?.role || "cold_caller") as Role,
  };
}

export function getDashboardUrl(role: Role): string {
  const urls: Record<Role, string> = {
    ceo: "/dashboard/ceo",
    cold_caller: "/dashboard/cold-caller",
    developer: "/dashboard/developer",
  };
  return urls[role] || "/login";
}
