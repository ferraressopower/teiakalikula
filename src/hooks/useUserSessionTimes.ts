import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

const PING_INTERVAL_S = 30;
const SESSION_GAP_MS = 60_000; // gap > 60s = nova sessão

export interface UserSessionSummary {
  user_id: string;
  display_name: string;
  email: string;
  avatar_url: string | null;
  total_seconds: number;
  ping_count: number;
  registered_at: string | null;
}

export interface SessionBlock {
  start: string;
  end: string;
  duration_seconds: number;
}

export interface DailyOnline {
  date: string;
  minutes: number;
}

function buildDateFilter(period: string): string | null {
  const now = new Date();
  if (period === "today") {
    return new Date(now.getFullYear(), now.getMonth(), now.getDate()).toISOString();
  }
  if (period === "7d") {
    return new Date(now.getTime() - 7 * 86_400_000).toISOString();
  }
  if (period === "30d") {
    return new Date(now.getTime() - 30 * 86_400_000).toISOString();
  }
  return null; // total
}

export function useUserSessionSummaries(period: string) {
  return useQuery({
    queryKey: ["admin-session-summaries", period],
    queryFn: async () => {
      // 1. Fetch pings
      const since = buildDateFilter(period);
      let query = supabase
        .from("admin_events_log")
        .select("user_id, received_at")
        .eq("event_type", "session_ping")
        .order("received_at", { ascending: true });

      if (since) {
        query = query.gte("received_at", since);
      }

      // Paginate to avoid 1000 row limit
      const allPings: { user_id: string | null; received_at: string }[] = [];
      let page = 0;
      const pageSize = 1000;
      while (true) {
        const { data, error } = await query.range(page * pageSize, (page + 1) * pageSize - 1);
        if (error) throw error;
        if (!data || data.length === 0) break;
        allPings.push(...data);
        if (data.length < pageSize) break;
        page++;
      }

      // 2. Group by user_id and count pings
      const userPings = new Map<string, number>();
      for (const p of allPings) {
        if (!p.user_id) continue;
        userPings.set(p.user_id, (userPings.get(p.user_id) || 0) + 1);
      }

      // 3. Fetch emails via edge function FIRST to get all users
      const { data: sessionData } = await supabase.auth.getSession();
      let emailMap = new Map<string, string>();
      try {
        const res = await fetch(
          `${import.meta.env.VITE_SUPABASE_URL || "https://qyghtfqhrypglxyvbydz.supabase.co"}/functions/v1/broadcast-automation-email`,
          {
            method: "GET",
            headers: {
              Authorization: `Bearer ${sessionData?.session?.access_token}`,
              "Content-Type": "application/json",
              apikey: import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY || "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InF5Z2h0ZnFocnlwZ2x4eXZieWR6Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTM5NjI2NjgsImV4cCI6MjA2OTUzODY2OH0.UTu6oNJjyNsHI4ihaNnLOI9fuSrOKlgjRIw22TUnLxE",
            },
          }
        );
        if (res.ok) {
          const users: { user_id: string; email: string }[] = await res.json();
          users.forEach((u) => emailMap.set(u.user_id, u.email));
        }
      } catch {
        // email lookup failed, continue without emails
      }

      // 4. Fetch profiles for ALL known user IDs (from pings + email list)
      const allUserIds = Array.from(new Set([...userPings.keys(), ...emailMap.keys()]));
      if (allUserIds.length === 0) return [];

      // Fetch in batches of 100 to avoid query limits
      const profileMap = new Map<string, { display_name: string | null; avatar_url: string | null; created_at: string | null }>();
      for (let i = 0; i < allUserIds.length; i += 100) {
        const batch = allUserIds.slice(i, i + 100);
        const { data: profiles } = await supabase
          .from("profiles")
          .select("user_id, display_name, avatar_url, created_at")
          .in("user_id", batch);
        (profiles || []).forEach((p) => profileMap.set(p.user_id, p));
      }

      // 4. Fetch emails via edge function
      const { data: sessionData } = await supabase.auth.getSession();
      let emailMap = new Map<string, string>();
      try {
        const res = await fetch(
          `${import.meta.env.VITE_SUPABASE_URL || "https://qyghtfqhrypglxyvbydz.supabase.co"}/functions/v1/broadcast-automation-email`,
          {
            method: "GET",
            headers: {
              Authorization: `Bearer ${sessionData?.session?.access_token}`,
              "Content-Type": "application/json",
              apikey: import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY || "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InF5Z2h0ZnFocnlwZ2x4eXZieWR6Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTM5NjI2NjgsImV4cCI6MjA2OTUzODY2OH0.UTu6oNJjyNsHI4ihaNnLOI9fuSrOKlgjRIw22TUnLxE",
            },
          }
        );
        if (res.ok) {
          const users: { user_id: string; email: string }[] = await res.json();
          users.forEach((u) => emailMap.set(u.user_id, u.email));
        }
      } catch {
        // email lookup failed, continue without emails
      }

      // 5. Build summaries — include ALL users from email list, not just those with pings
      const summaries: UserSessionSummary[] = [];
      
      // First add users that have pings
      const processedUserIds = new Set<string>();
      for (const [uid, count] of userPings) {
        processedUserIds.add(uid);
        const profile = profileMap.get(uid);
        summaries.push({
          user_id: uid,
          display_name: profile?.display_name || emailMap.get(uid) || uid.slice(0, 8),
          email: emailMap.get(uid) || "",
          avatar_url: profile?.avatar_url || null,
          total_seconds: count * PING_INTERVAL_S,
          ping_count: count,
          registered_at: profile?.created_at || null,
        });
      }

      // Then add ALL users from emailMap that don't have pings (0 time)
      for (const [uid, email] of emailMap) {
        if (processedUserIds.has(uid)) continue;
        // Fetch profile for these users too
        const profile = profileMap.get(uid);
        // If not in profileMap, fetch individually
        let avatarUrl: string | null = null;
        let displayName: string | null = null;
        let createdAt: string | null = null;
        if (profile) {
          avatarUrl = profile.avatar_url;
          displayName = profile.display_name;
          createdAt = profile.created_at;
        }
        summaries.push({
          user_id: uid,
          display_name: displayName || email || uid.slice(0, 8),
          email: email || "",
          avatar_url: avatarUrl,
          total_seconds: 0,
          ping_count: 0,
          registered_at: createdAt,
        });
      }

      summaries.sort((a, b) => b.total_seconds - a.total_seconds);
      return summaries;
    },
    staleTime: 60_000,
  });
}

export function useUserSessionDetail(userId: string | null, period: string) {
  return useQuery({
    queryKey: ["admin-session-detail", userId, period],
    enabled: !!userId,
    queryFn: async () => {
      const since = buildDateFilter(period);
      let query = supabase
        .from("admin_events_log")
        .select("received_at")
        .eq("event_type", "session_ping")
        .eq("user_id", userId!)
        .order("received_at", { ascending: true });

      if (since) {
        query = query.gte("received_at", since);
      }

      const allPings: string[] = [];
      let page = 0;
      const pageSize = 1000;
      while (true) {
        const { data, error } = await query.range(page * pageSize, (page + 1) * pageSize - 1);
        if (error) throw error;
        if (!data || data.length === 0) break;
        allPings.push(...data.map((d) => d.received_at));
        if (data.length < pageSize) break;
        page++;
      }

      // Group into sessions
      const sessions: SessionBlock[] = [];
      if (allPings.length === 0) return { sessions, daily: [] };

      let sessionStart = allPings[0];
      let sessionEnd = allPings[0];

      for (let i = 1; i < allPings.length; i++) {
        const prev = new Date(allPings[i - 1]).getTime();
        const curr = new Date(allPings[i]).getTime();
        if (curr - prev > SESSION_GAP_MS) {
          // Close previous session
          sessions.push({
            start: sessionStart,
            end: sessionEnd,
            duration_seconds: Math.max(
              PING_INTERVAL_S,
              Math.round((new Date(sessionEnd).getTime() - new Date(sessionStart).getTime()) / 1000) + PING_INTERVAL_S
            ),
          });
          sessionStart = allPings[i];
        }
        sessionEnd = allPings[i];
      }
      // Close last session
      sessions.push({
        start: sessionStart,
        end: sessionEnd,
        duration_seconds: Math.max(
          PING_INTERVAL_S,
          Math.round((new Date(sessionEnd).getTime() - new Date(sessionStart).getTime()) / 1000) + PING_INTERVAL_S
        ),
      });

      // Daily aggregation
      const dailyMap = new Map<string, number>();
      for (const s of sessions) {
        const day = s.start.slice(0, 10);
        dailyMap.set(day, (dailyMap.get(day) || 0) + s.duration_seconds);
      }
      const daily: DailyOnline[] = Array.from(dailyMap.entries())
        .map(([date, secs]) => ({ date, minutes: Math.round(secs / 60) }))
        .sort((a, b) => a.date.localeCompare(b.date));

      return { sessions: sessions.reverse(), daily };
    },
    staleTime: 60_000,
  });
}

export function formatDuration(totalSeconds: number): string {
  if (totalSeconds < 60) return `${totalSeconds}s`;
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  if (hours === 0) return `${minutes}min`;
  return `${hours}h ${minutes}min`;
}
