import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "@/hooks/use-toast";

// --- Endpoints ---

export function useWebhookEndpoints() {
  return useQuery({
    queryKey: ["admin-webhook-endpoints"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("admin_webhook_endpoints")
        .select("*")
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data;
    },
  });
}

export function useCreateEndpoint() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (payload: {
      name: string;
      url: string;
      events?: string[];
      headers?: Record<string, string>;
      timeout_ms?: number;
      max_retries?: number;
      is_active?: boolean;
    }) => {
      const { data: { user } } = await supabase.auth.getUser();
      const { data, error } = await supabase
        .from("admin_webhook_endpoints")
        .insert({ ...payload, created_by: user?.id ?? null })
        .select()
        .single();
      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["admin-webhook-endpoints"] });
      toast({ title: "Endpoint criado com sucesso" });
    },
    onError: () => {
      toast({ title: "Erro ao criar endpoint", variant: "destructive" });
    },
  });
}

export function useUpdateEndpoint() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({
      id,
      ...payload
    }: {
      id: string;
      name?: string;
      url?: string;
      events?: string[];
      headers?: Record<string, string>;
      timeout_ms?: number;
      max_retries?: number;
      is_active?: boolean;
    }) => {
      const { data, error } = await supabase
        .from("admin_webhook_endpoints")
        .update(payload)
        .eq("id", id)
        .select()
        .single();
      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["admin-webhook-endpoints"] });
      toast({ title: "Endpoint atualizado" });
    },
    onError: () => {
      toast({ title: "Erro ao atualizar endpoint", variant: "destructive" });
    },
  });
}

export function useDeleteEndpoint() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase
        .from("admin_webhook_endpoints")
        .delete()
        .eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["admin-webhook-endpoints"] });
      toast({ title: "Endpoint removido" });
    },
    onError: () => {
      toast({ title: "Erro ao remover endpoint", variant: "destructive" });
    },
  });
}

// --- Logs ---

export function useWebhookLogs(filters?: {
  endpointId?: string;
  status?: string;
  eventType?: string;
  page?: number;
  pageSize?: number;
}) {
  const page = filters?.page ?? 0;
  const pageSize = filters?.pageSize ?? 20;

  return useQuery({
    queryKey: ["admin-webhook-logs", filters],
    queryFn: async () => {
      let query = supabase
        .from("admin_webhook_logs")
        .select("*, admin_webhook_endpoints(name, url)")
        .order("sent_at", { ascending: false })
        .range(page * pageSize, (page + 1) * pageSize - 1);

      if (filters?.endpointId) query = query.eq("endpoint_id", filters.endpointId);
      if (filters?.status) query = query.eq("status", filters.status);
      if (filters?.eventType) query = query.eq("event_type", filters.eventType);

      const { data, error } = await query;
      if (error) throw error;
      return data;
    },
  });
}

// --- Event Logs ---

export function useEventLogs(filters?: {
  eventType?: string;
  page?: number;
  pageSize?: number;
}) {
  const page = filters?.page ?? 0;
  const pageSize = filters?.pageSize ?? 20;

  return useQuery({
    queryKey: ["admin-events-log", filters],
    queryFn: async () => {
      let query = supabase
        .from("admin_events_log")
        .select("*")
        .order("received_at", { ascending: false })
        .range(page * pageSize, (page + 1) * pageSize - 1);

      if (filters?.eventType) query = query.eq("event_type", filters.eventType);

      const { data, error } = await query;
      if (error) throw error;
      return data;
    },
  });
}

// --- Resend ---

export function useResendWebhook() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (logId: string) => {
      // Get log details
      const { data: log, error: logError } = await supabase
        .from("admin_webhook_logs")
        .select("*, admin_webhook_endpoints(*)")
        .eq("id", logId)
        .single();
      if (logError || !log) throw logError ?? new Error("Log not found");

      const endpoint = log.admin_webhook_endpoints as any;
      if (!endpoint) throw new Error("Endpoint not found");

      // Resend via edge function
      const { data: { session } } = await supabase.auth.getSession();
      const projectId = import.meta.env.VITE_SUPABASE_PROJECT_ID;
      
      const res = await fetch(
        `https://${projectId}.supabase.co/functions/v1/webhook-receiver`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            apikey: import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY,
            ...(session?.access_token
              ? { Authorization: `Bearer ${session.access_token}` }
              : {}),
          },
          body: JSON.stringify({
            event_type: log.event_type,
            payload: (log.payload as any)?.data ?? log.payload,
            source: "resend",
          }),
        }
      );

      if (!res.ok) throw new Error("Resend failed");
      return await res.json();
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["admin-webhook-logs"] });
      toast({ title: "Webhook reenviado com sucesso" });
    },
    onError: () => {
      toast({ title: "Erro ao reenviar webhook", variant: "destructive" });
    },
  });
}
