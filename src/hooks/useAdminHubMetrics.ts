import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

export function useAdminHubMetrics() {
  const newUsersToday = useQuery({
    queryKey: ["admin-hub-new-users-today"],
    queryFn: async () => {
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      const { count } = await supabase
        .from("profiles")
        .select("*", { count: "exact", head: true })
        .gte("created_at", today.toISOString());
      return count ?? 0;
    },
    staleTime: 60_000,
  });

  const newUsers7d = useQuery({
    queryKey: ["admin-hub-new-users-7d"],
    queryFn: async () => {
      const d = new Date();
      d.setDate(d.getDate() - 7);
      const { count } = await supabase
        .from("profiles")
        .select("*", { count: "exact", head: true })
        .gte("created_at", d.toISOString());
      return count ?? 0;
    },
    staleTime: 60_000,
  });

  const activeSubscriptions = useQuery({
    queryKey: ["admin-hub-active-subs"],
    queryFn: async () => {
      const { count } = await supabase
        .from("subscriptions")
        .select("*", { count: "exact", head: true })
        .eq("status", "active")
        .neq("plan", "free");
      return count ?? 0;
    },
    staleTime: 60_000,
  });

  const recentUsers = useQuery({
    queryKey: ["admin-hub-recent-users"],
    queryFn: async () => {
      const { data } = await supabase
        .from("profiles")
        .select("user_id, display_name, avatar_url, created_at")
        .order("created_at", { ascending: false })
        .limit(10);
      return data ?? [];
    },
    staleTime: 60_000,
  });

  const totalUsers = useQuery({
    queryKey: ["admin-hub-total-users"],
    queryFn: async () => {
      const { count } = await supabase
        .from("profiles")
        .select("*", { count: "exact", head: true });
      return count ?? 0;
    },
    staleTime: 60_000,
  });

  return {
    newUsersToday: newUsersToday.data ?? 0,
    newUsers7d: newUsers7d.data ?? 0,
    activeSubscriptions: activeSubscriptions.data ?? 0,
    recentUsers: recentUsers.data ?? [],
    totalUsers: totalUsers.data ?? 0,
    isLoading:
      newUsersToday.isLoading ||
      newUsers7d.isLoading ||
      activeSubscriptions.isLoading ||
      recentUsers.isLoading,
  };
}
