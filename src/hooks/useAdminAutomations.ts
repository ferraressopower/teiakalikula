import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

export const TRIGGER_EVENTS = [
  { value: "user_login", label: "Login de usuário" },
  { value: "user_logout", label: "Logout de usuário" },
  { value: "user_registered", label: "Novo cadastro" },
  { value: "post_created", label: "Post criado" },
  { value: "comment_created", label: "Comentário criado" },
  { value: "group_joined", label: "Entrou em grupo" },
  { value: "quiz_completed", label: "Quiz concluído" },
  { value: "session_ping", label: "Ping de sessão" },
] as const;

export type ActionType = "webhook" | "notification" | "add_to_group" | "send_email";

export const DELAY_OPTIONS = [
  { value: 0, label: "Imediato" },
  { value: 5, label: "5 minutos" },
  { value: 30, label: "30 minutos" },
  { value: 60, label: "1 hora" },
  { value: 240, label: "4 horas" },
  { value: 480, label: "8 horas" },
  { value: 720, label: "12 horas" },
  { value: 1440, label: "1 dia" },
  { value: 2880, label: "2 dias" },
  { value: 4320, label: "3 dias" },
  { value: 5760, label: "4 dias" },
  { value: 7200, label: "5 dias" },
  { value: 8640, label: "6 dias" },
  { value: 10080, label: "7 dias" },
  { value: -1, label: "Personalizado" },
] as const;

export interface AutomationAction {
  id?: string;
  action_type: ActionType;
  config: Record<string, any>;
  execution_order: number;
}

export interface Automation {
  id: string;
  name: string;
  trigger_event: string;
  is_active: boolean;
  created_by: string | null;
  created_at: string;
  updated_at: string;
  actions?: AutomationAction[];
}

export function useAutomations() {
  return useQuery({
    queryKey: ["admin-automations"],
    queryFn: async () => {
      const { data: automations, error } = await supabase
        .from("admin_automations")
        .select("*")
        .order("created_at", { ascending: false });

      if (error) throw error;

      const { data: actions, error: actionsError } = await supabase
        .from("admin_automation_actions")
        .select("*")
        .order("execution_order", { ascending: true });

      if (actionsError) throw actionsError;

      return (automations as Automation[]).map((auto) => ({
        ...auto,
        actions: (actions || [])
          .filter((a: any) => a.automation_id === auto.id)
          .map((a: any) => ({
            id: a.id,
            action_type: a.action_type as ActionType,
            config: a.config as Record<string, any>,
            execution_order: a.execution_order,
          })),
      }));
    },
  });
}

export function useCreateAutomation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      name,
      trigger_event,
      is_active,
      actions,
    }: {
      name: string;
      trigger_event: string;
      is_active: boolean;
      actions: AutomationAction[];
    }) => {
      const { data: { session } } = await supabase.auth.getSession();
      const user = session?.user;

      const { data: automation, error } = await supabase
        .from("admin_automations")
        .insert({ name, trigger_event, is_active, created_by: user?.id })
        .select()
        .single();

      if (error) throw error;

      if (actions.length > 0) {
        const actionsToInsert = actions.map((a, i) => ({
          automation_id: automation.id,
          action_type: a.action_type,
          config: a.config,
          execution_order: i,
        }));

        const { error: actionsError } = await supabase
          .from("admin_automation_actions")
          .insert(actionsToInsert);

        if (actionsError) throw actionsError;
      }

      return automation;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-automations"] });
      toast.success("Automação criada com sucesso");
    },
    onError: (err: any) => {
      toast.error("Erro ao criar automação: " + err.message);
    },
  });
}

export function useUpdateAutomation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      id,
      name,
      trigger_event,
      is_active,
      actions,
    }: {
      id: string;
      name: string;
      trigger_event: string;
      is_active: boolean;
      actions: AutomationAction[];
    }) => {
      const { error } = await supabase
        .from("admin_automations")
        .update({ name, trigger_event, is_active })
        .eq("id", id);

      if (error) throw error;

      // Delete old actions and re-insert
      await supabase
        .from("admin_automation_actions")
        .delete()
        .eq("automation_id", id);

      if (actions.length > 0) {
        const actionsToInsert = actions.map((a, i) => ({
          automation_id: id,
          action_type: a.action_type,
          config: a.config,
          execution_order: i,
        }));

        const { error: actionsError } = await supabase
          .from("admin_automation_actions")
          .insert(actionsToInsert);

        if (actionsError) throw actionsError;
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-automations"] });
      toast.success("Automação atualizada");
    },
    onError: (err: any) => {
      toast.error("Erro ao atualizar: " + err.message);
    },
  });
}

export function useDeleteAutomation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase
        .from("admin_automations")
        .delete()
        .eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-automations"] });
      toast.success("Automação excluída");
    },
    onError: (err: any) => {
      toast.error("Erro ao excluir: " + err.message);
    },
  });
}

export function useToggleAutomation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ id, is_active }: { id: string; is_active: boolean }) => {
      const { error } = await supabase
        .from("admin_automations")
        .update({ is_active })
        .eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-automations"] });
    },
    onError: (err: any) => {
      toast.error("Erro ao alterar status: " + err.message);
    },
  });
}

export function useAutomationLogs(statusFilter?: string) {
  return useQuery({
    queryKey: ["admin-automation-logs", statusFilter],
    queryFn: async () => {
      let query = supabase
        .from("admin_automation_logs")
        .select("*")
        .order("executed_at", { ascending: false })
        .limit(100);

      if (statusFilter && statusFilter !== "all") {
        query = query.eq("status", statusFilter);
      }

      const { data, error } = await query;
      if (error) throw error;
      return data;
    },
  });
}
