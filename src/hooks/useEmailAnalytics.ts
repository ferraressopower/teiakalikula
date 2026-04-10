import { useState, useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { subDays, format, startOfDay, eachDayOfInterval } from "date-fns";

export type DateRange = "7d" | "30d" | "90d" | "custom";

const PAGE_SIZE = 1000;

async function fetchAllEvents(startDate: string, endDate: string) {
  const all: any[] = [];
  let from = 0;
  while (true) {
    const { data, error } = await supabase
      .from("admin_email_events")
      .select("*")
      .gte("created_at", startDate)
      .lte("created_at", endDate)
      .order("created_at", { ascending: true })
      .range(from, from + PAGE_SIZE - 1);
    if (error) throw error;
    if (!data || data.length === 0) break;
    all.push(...data);
    if (data.length < PAGE_SIZE) break;
    from += PAGE_SIZE;
  }
  return all;
}

async function fetchAllConversions(startDate: string, endDate: string) {
  const all: any[] = [];
  let from = 0;
  while (true) {
    const { data, error } = await supabase
      .from("admin_email_conversions")
      .select("*")
      .gte("created_at", startDate)
      .lte("created_at", endDate)
      .order("created_at", { ascending: true })
      .range(from, from + PAGE_SIZE - 1);
    if (error) throw error;
    if (!data || data.length === 0) break;
    all.push(...data);
    if (data.length < PAGE_SIZE) break;
    from += PAGE_SIZE;
  }
  return all;
}

interface EmailEvent {
  id: string;
  user_id: string | null;
  automation_id: string | null;
  action_id: string | null;
  email_message_id: string | null;
  event_type: string;
  metadata: any;
  created_at: string;
}

interface EmailConversion {
  id: string;
  user_id: string | null;
  automation_id: string | null;
  action_id: string | null;
  email_id: string | null;
  conversion_type: string;
  conversion_value: number;
  metadata: any;
  created_at: string;
}

export interface OverviewMetrics {
  totalSent: number;
  totalDelivered: number;
  totalOpened: number;
  totalClicked: number;
  totalBounced: number;
  totalConversions: number;
  totalRevenue: number;
  openRate: number;
  clickRate: number;
}

export interface DailyMetric {
  date: string;
  sent: number;
  opened: number;
  clicked: number;
}

export interface AutomationMetrics {
  automationId: string;
  automationName: string;
  sent: number;
  opened: number;
  clicked: number;
  conversions: number;
  revenue: number;
  openRate: number;
  clickRate: number;
}

export interface ActionMetrics {
  actionId: string;
  executionOrder: number;
  sent: number;
  opened: number;
  clicked: number;
  conversions: number;
  revenue: number;
  openRate: number;
  clickRate: number;
  subject?: string;
}

export interface UserEmailHistory {
  userId: string;
  displayName: string;
  email: string;
  events: EmailEvent[];
}

export function useEmailAnalytics(
  dateRange: DateRange = "30d",
  customRange?: { from: Date; to: Date }
) {
  const { startDate, endDate } = useMemo(() => {
    if (dateRange === "custom" && customRange) {
      return {
        startDate: startOfDay(customRange.from).toISOString(),
        endDate: new Date(
          startOfDay(customRange.to).getTime() + 86400000 - 1
        ).toISOString(),
      };
    }
    const days = dateRange === "7d" ? 7 : dateRange === "30d" ? 30 : 90;
    return {
      startDate: subDays(new Date(), days).toISOString(),
      endDate: new Date().toISOString(),
    };
  }, [dateRange, customRange]);

  // Fetch all email events in date range (paginated to bypass 1000-row limit)
  const { data: events = [], isLoading: eventsLoading } = useQuery({
    queryKey: ["email-events", startDate, endDate],
    queryFn: async () => {
      return (await fetchAllEvents(startDate, endDate)) as EmailEvent[];
    },
    staleTime: 60_000,
  });

  // Fetch conversions in date range (paginated to bypass 1000-row limit)
  const { data: conversions = [], isLoading: conversionsLoading } = useQuery({
    queryKey: ["email-conversions", startDate, endDate],
    queryFn: async () => {
      return (await fetchAllConversions(startDate, endDate)) as EmailConversion[];
    },
    staleTime: 60_000,
  });

  // Fetch automations for name mapping
  const { data: automations = [] } = useQuery({
    queryKey: ["automations-list"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("admin_automations")
        .select("id, name")
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data || [];
    },
    staleTime: 5 * 60_000,
  });

  // Fetch automation actions (send_email only) for valid action_id filtering
  const { data: automationActions = [] } = useQuery({
    queryKey: ["automation-actions-list"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("admin_automation_actions")
        .select("id, automation_id, execution_order, config")
        .eq("action_type", "send_email")
        .order("execution_order");
      if (error) throw error;
      return data || [];
    },
    staleTime: 5 * 60_000,
  });

  // Compute overview metrics
  const overview: OverviewMetrics = useMemo(() => {
    const totalSent = events.filter((e) => e.event_type === "EMAIL_SENT").length;
    const totalOpened = events.filter((e) => e.event_type === "EMAIL_OPENED").length;
    const totalClicked = events.filter((e) => e.event_type === "EMAIL_CLICKED").length;
    const totalBounced = events.filter((e) => e.event_type === "EMAIL_BOUNCED").length;
    const totalConversions = conversions.length;
    const totalRevenue = conversions.reduce((sum, c) => sum + (Number(c.conversion_value) || 0), 0);

    return {
      totalSent,
      totalDelivered: totalSent - totalBounced,
      totalOpened,
      totalClicked,
      totalBounced,
      totalConversions,
      totalRevenue,
      openRate: totalSent > 0 ? (totalOpened / totalSent) * 100 : 0,
      clickRate: totalSent > 0 ? (totalClicked / totalSent) * 100 : 0,
    };
  }, [events, conversions]);

  // Compute daily metrics for chart
  const dailyMetrics: DailyMetric[] = useMemo(() => {
    const from =
      dateRange === "custom" && customRange
        ? startOfDay(customRange.from)
        : startOfDay(subDays(new Date(), dateRange === "7d" ? 7 : dateRange === "30d" ? 30 : 90));
    const to =
      dateRange === "custom" && customRange
        ? startOfDay(customRange.to)
        : startOfDay(new Date());

    const days = eachDayOfInterval({ start: from, end: to });
    const map = new Map<string, DailyMetric>();
    days.forEach((d) => {
      const key = format(d, "yyyy-MM-dd");
      map.set(key, { date: key, sent: 0, opened: 0, clicked: 0 });
    });

    events.forEach((e) => {
      const day = format(new Date(e.created_at), "yyyy-MM-dd");
      const entry = map.get(day);
      if (!entry) return;
      if (e.event_type === "EMAIL_SENT") entry.sent++;
      if (e.event_type === "EMAIL_OPENED") entry.opened++;
      if (e.event_type === "EMAIL_CLICKED") entry.clicked++;
    });

    return Array.from(map.values());
  }, [events, dateRange, customRange]);

  // Compute per-automation metrics
  const automationMetrics: AutomationMetrics[] = useMemo(() => {
    const nameMap = new Map(automations.map((a) => [a.id, a.name]));
    const metricsMap = new Map<string, AutomationMetrics>();

    events.forEach((e) => {
      if (!e.automation_id) return;
      if (!metricsMap.has(e.automation_id)) {
        metricsMap.set(e.automation_id, {
          automationId: e.automation_id,
          automationName: nameMap.get(e.automation_id) || "Desconhecida",
          sent: 0, opened: 0, clicked: 0, conversions: 0, revenue: 0,
          openRate: 0, clickRate: 0,
        });
      }
      const m = metricsMap.get(e.automation_id)!;
      if (e.event_type === "EMAIL_SENT") m.sent++;
      if (e.event_type === "EMAIL_OPENED") m.opened++;
      if (e.event_type === "EMAIL_CLICKED") m.clicked++;
    });

    conversions.forEach((c) => {
      if (!c.automation_id) return;
      const m = metricsMap.get(c.automation_id);
      if (m) {
        m.conversions++;
        m.revenue += Number(c.conversion_value) || 0;
      }
    });

    return Array.from(metricsMap.values()).map((m) => ({
      ...m,
      openRate: m.sent > 0 ? (m.opened / m.sent) * 100 : 0,
      clickRate: m.sent > 0 ? (m.clicked / m.sent) * 100 : 0,
    })).sort((a, b) => b.sent - a.sent);
  }, [events, conversions, automations]);

  // Compute per-action metrics for a specific automation (includes orphaned action IDs)
  const getActionMetrics = (automationId: string): ActionMetrics[] => {
    const validActions = automationActions.filter(a => a.automation_id === automationId);
    const validActionIds = new Set(validActions.map(a => a.id));
    const actionOrderMap = new Map(validActions.map(a => [a.id, a.execution_order]));
    const actionSubjectMap = new Map(validActions.map(a => [a.id, (a.config as any)?.subject || ""]));

    // Build subject -> currentActionId map for reconciliation
    const subjectToCurrentId = new Map<string, string>();
    validActions.forEach(a => {
      const subject = ((a.config as any)?.subject || "").trim().toLowerCase();
      if (subject) subjectToCurrentId.set(subject, a.id);
    });

    const automationEvents = events.filter((e) => e.automation_id === automationId && e.action_id);

    // Build orphanActionId -> subject map from EMAIL_SENT events (they have metadata.subject)
    const orphanSubjectMap = new Map<string, string>();
    automationEvents
      .filter(e => !validActionIds.has(e.action_id!) && e.event_type === "EMAIL_SENT")
      .forEach(e => {
        const aid = e.action_id!;
        if (!orphanSubjectMap.has(aid)) {
          const subject = ((e.metadata as any)?.subject || "").trim();
          if (subject) orphanSubjectMap.set(aid, subject);
        }
      });

    // Build orphanActionId -> currentActionId reconciliation map
    const orphanToCurrentMap = new Map<string, string>();
    orphanSubjectMap.forEach((subject, orphanId) => {
      const currentId = subjectToCurrentId.get(subject.toLowerCase());
      if (currentId) orphanToCurrentMap.set(orphanId, currentId);
    });

    const actionsMap = new Map<string, ActionMetrics>();

    // Initialize all valid actions
    validActions.forEach(a => {
      actionsMap.set(a.id, {
        actionId: a.id,
        executionOrder: a.execution_order,
        sent: 0, opened: 0, clicked: 0, conversions: 0, revenue: 0,
        openRate: 0, clickRate: 0,
        subject: (a.config as any)?.subject || "",
      });
    });

    // Process ALL events: reconcile orphans into current actions
    let maxOrder = validActions.length > 0
      ? Math.max(...validActions.map(a => a.execution_order))
      : -1;

    automationEvents.forEach((e) => {
      const aid = e.action_id!;
      // Determine target action id: current, reconciled orphan, or standalone orphan
      let targetId = aid;
      if (!validActionIds.has(aid)) {
        const reconciledId = orphanToCurrentMap.get(aid);
        if (reconciledId) {
          targetId = reconciledId;
        } else {
          // Truly unmatched orphan — create standalone row
          if (!actionsMap.has(aid)) {
            maxOrder++;
            actionsMap.set(aid, {
              actionId: aid,
              executionOrder: maxOrder,
              sent: 0, opened: 0, clicked: 0, conversions: 0, revenue: 0,
              openRate: 0, clickRate: 0,
              subject: orphanSubjectMap.get(aid) || (e.metadata as any)?.subject || "(email anterior)",
            });
          }
          targetId = aid;
        }
      }

      const m = actionsMap.get(targetId);
      if (!m) return;
      if (e.event_type === "EMAIL_SENT") m.sent++;
      if (e.event_type === "EMAIL_OPENED") m.opened++;
      if (e.event_type === "EMAIL_CLICKED") m.clicked++;
    });

    // Process conversions with same reconciliation
    conversions
      .filter((c) => c.automation_id === automationId && c.action_id)
      .forEach((c) => {
        let targetId = c.action_id!;
        if (!validActionIds.has(targetId)) {
          const reconciledId = orphanToCurrentMap.get(targetId);
          if (reconciledId) targetId = reconciledId;
        }
        const m = actionsMap.get(targetId);
        if (m) {
          m.conversions++;
          m.revenue += Number(c.conversion_value) || 0;
        }
      });

    return Array.from(actionsMap.values())
      .map((m) => ({
        ...m,
        openRate: m.sent > 0 ? (m.opened / m.sent) * 100 : 0,
        clickRate: m.sent > 0 ? (m.clicked / m.sent) * 100 : 0,
      }))
      .sort((a, b) => a.executionOrder - b.executionOrder);
  };

  // Get funnel data for a specific automation
  const getFunnelData = (automationId: string) => {
    const autoEvents = events.filter((e) => e.automation_id === automationId);
    const autoConversions = conversions.filter((c) => c.automation_id === automationId);

    const sent = autoEvents.filter((e) => e.event_type === "EMAIL_SENT").length;
    const opened = autoEvents.filter((e) => e.event_type === "EMAIL_OPENED").length;
    const clicked = autoEvents.filter((e) => e.event_type === "EMAIL_CLICKED").length;
    const converted = autoConversions.length;

    return [
      { label: "Enviados", value: sent, color: "hsl(var(--primary))" },
      { label: "Abertos", value: opened, color: "hsl(var(--chart-2))" },
      { label: "Clicados", value: clicked, color: "hsl(var(--chart-3))" },
      { label: "Convertidos", value: converted, color: "hsl(var(--chart-4))" },
    ];
  };

  return {
    events,
    conversions,
    automations,
    overview,
    dailyMetrics,
    automationMetrics,
    getActionMetrics,
    getFunnelData,
    isLoading: eventsLoading || conversionsLoading,
  };
}

// Hook to get click details from already-loaded events
export interface ClickDetail {
  eventId: string;
  userId: string;
  displayName: string;
  email: string;
  url: string;
  automationName: string;
  clickedAt: string;
}

export function useClickDetails(
  events: Array<{ id: string; user_id: string | null; automation_id: string | null; event_type: string; metadata: any; created_at: string }>,
  automations: Array<{ id: string; name: string }>,
  enabled: boolean
) {
  const clickEvents = useMemo(
    () => events.filter((e) => e.event_type === "EMAIL_CLICKED" && e.user_id),
    [events]
  );

  const userIds = useMemo(
    () => [...new Set(clickEvents.map((e) => e.user_id!))],
    [clickEvents]
  );

  // Fetch display names from profiles
  const { data: profiles = [] } = useQuery({
    queryKey: ["click-profiles", userIds],
    queryFn: async () => {
      if (userIds.length === 0) return [];
      const { data } = await supabase
        .from("profiles")
        .select("user_id, display_name")
        .in("user_id", userIds);
      return data || [];
    },
    enabled: enabled && userIds.length > 0,
    staleTime: 60_000,
  });

  // Fetch emails via edge function
  const { data: emailMap = {} } = useQuery({
    queryKey: ["click-emails", userIds],
    queryFn: async () => {
      if (userIds.length === 0) return {};
      const { data: sessionData } = await supabase.auth.getSession();
      const accessToken = sessionData?.session?.access_token;
      if (!accessToken) return {};

      const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
      const anonKey = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY;

      const response = await fetch(
        `${supabaseUrl}/functions/v1/broadcast-automation-email?action=resolve-emails&user_ids=${userIds.join(",")}`,
        {
          method: "GET",
          headers: {
            Authorization: `Bearer ${accessToken}`,
            apikey: anonKey,
          },
        }
      );

      if (!response.ok) return {};
      const result = await response.json();
      return (result.emailMap || {}) as Record<string, string>;
    },
    enabled: enabled && userIds.length > 0,
    staleTime: 60_000,
  });

  const details: ClickDetail[] = useMemo(() => {
    const nameMap = new Map(profiles.map((p: any) => [p.user_id, p.display_name || "Sem nome"]));
    const autoMap = new Map(automations.map((a) => [a.id, a.name]));

    return clickEvents
      .map((e) => ({
        eventId: e.id,
        userId: e.user_id!,
        displayName: nameMap.get(e.user_id!) || "Desconhecido",
        email: emailMap[e.user_id!] || "",
        url: e.metadata?.url || "",
        automationName: e.automation_id ? autoMap.get(e.automation_id) || "Desconhecida" : "—",
        clickedAt: e.created_at,
      }))
      .sort((a, b) => new Date(b.clickedAt).getTime() - new Date(a.clickedAt).getTime());
  }, [clickEvents, profiles, emailMap, automations]);

  return { details, isLoading: false };
}

// Separate hook for user history search
export function useEmailUserHistory(searchTerm: string) {
  const { data, isLoading } = useQuery({
    queryKey: ["email-user-history", searchTerm],
    queryFn: async () => {
      if (!searchTerm || searchTerm.length < 2) return [];

      const { data: profiles, error: profileErr } = await supabase
        .from("profiles")
        .select("user_id, display_name")
        .ilike("display_name", `%${searchTerm}%`)
        .limit(10);

      if (profileErr || !profiles || profiles.length === 0) return [];

      const userIds = profiles.map((p) => p.user_id);

      const { data: events } = await supabase
        .from("admin_email_events")
        .select("*")
        .in("user_id", userIds)
        .order("created_at", { ascending: false })
        .limit(200);

      return profiles.map((p) => ({
        userId: p.user_id,
        displayName: p.display_name || "Sem nome",
        email: "",
        events: (events || []).filter((e: any) => e.user_id === p.user_id) as EmailEvent[],
      }));
    },
    enabled: searchTerm.length >= 2,
    staleTime: 30_000,
  });

  return { users: data || [], isLoading };
}
