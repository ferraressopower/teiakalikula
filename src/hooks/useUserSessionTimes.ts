import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

const PING_INTERVAL_S = 30;
const SESSION_GAP_MS = 120_000; // gap > 120s = nova sessão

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
  ping_count: number;
  pages: string[];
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

      // 3. Fetch emails via edge function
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
        // email lookup failed
      }

      // 4. Fetch profiles for ALL known user IDs
      const allUserIds = Array.from(new Set([...userPings.keys(), ...emailMap.keys()]));
      if (allUserIds.length === 0) return [];

      const profileMap = new Map<string, { display_name: string | null; avatar_url: string | null; created_at: string | null }>();
      for (let i = 0; i < allUserIds.length; i += 100) {
        const batch = allUserIds.slice(i, i + 100);
        const { data: profiles } = await supabase
          .from("profiles")
          .select("user_id, display_name, avatar_url, created_at")
          .in("user_id", batch);
        (profiles || []).forEach((p) => profileMap.set(p.user_id, p));
      }

      // 5. Build summaries
      const summaries: UserSessionSummary[] = [];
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

      for (const [uid, email] of emailMap) {
        if (processedUserIds.has(uid)) continue;
        const profile = profileMap.get(uid);
        summaries.push({
          user_id: uid,
          display_name: profile?.display_name || email || uid.slice(0, 8),
          email: email || "",
          avatar_url: profile?.avatar_url || null,
          total_seconds: 0,
          ping_count: 0,
          registered_at: profile?.created_at || null,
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
        .select("received_at, payload")
        .eq("event_type", "session_ping")
        .eq("user_id", userId!)
        .order("received_at", { ascending: true });

      if (since) {
        query = query.gte("received_at", since);
      }

      const allPings: { received_at: string; page: string | null }[] = [];
      let page = 0;
      const pageSize = 1000;
      while (true) {
        const { data, error } = await query.range(page * pageSize, (page + 1) * pageSize - 1);
        if (error) throw error;
        if (!data || data.length === 0) break;
        allPings.push(
          ...data.map((d) => ({
            received_at: d.received_at,
            page: (d.payload as Record<string, unknown>)?.page as string | null ?? null,
          }))
        );
        if (data.length < pageSize) break;
        page++;
      }

      // Group into sessions using 120s gap
      const sessions: SessionBlock[] = [];
      if (allPings.length === 0) return { sessions, daily: [] };

      let sessionStart = allPings[0].received_at;
      let sessionEnd = allPings[0].received_at;
      let sessionPingCount = 1;
      let sessionPages = new Set<string>();
      if (allPings[0].page) sessionPages.add(allPings[0].page);

      for (let i = 1; i < allPings.length; i++) {
        const prev = new Date(allPings[i - 1].received_at).getTime();
        const curr = new Date(allPings[i].received_at).getTime();
        if (curr - prev > SESSION_GAP_MS) {
          // Close previous session — duration = pingCount * 30s
          sessions.push({
            start: sessionStart,
            end: sessionEnd,
            duration_seconds: sessionPingCount * PING_INTERVAL_S,
            ping_count: sessionPingCount,
            pages: Array.from(sessionPages),
          });
          sessionStart = allPings[i].received_at;
          sessionPingCount = 0;
          sessionPages = new Set<string>();
        }
        sessionEnd = allPings[i].received_at;
        sessionPingCount++;
        if (allPings[i].page) sessionPages.add(allPings[i].page);
      }
      // Close last session
      sessions.push({
        start: sessionStart,
        end: sessionEnd,
        duration_seconds: sessionPingCount * PING_INTERVAL_S,
        ping_count: sessionPingCount,
        pages: Array.from(sessionPages),
      });

      // Daily aggregation — count pings per day * 30s (consistent with summary)
      const dailyPingMap = new Map<string, number>();
      for (const p of allPings) {
        const day = p.received_at.slice(0, 10);
        dailyPingMap.set(day, (dailyPingMap.get(day) || 0) + 1);
      }
      const daily: DailyOnline[] = Array.from(dailyPingMap.entries())
        .map(([date, count]) => ({ date, minutes: Math.round((count * PING_INTERVAL_S) / 60) }))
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
