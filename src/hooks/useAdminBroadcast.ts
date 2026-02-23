import { useQuery, useMutation } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

export interface BroadcastUser {
  user_id: string;
  email: string;
  display_name: string;
}

export function useBroadcastUsers() {
  return useQuery({
    queryKey: ["broadcast-users"],
    queryFn: async () => {
      const { data, error } = await supabase.functions.invoke(
        "broadcast-automation-email",
        { method: "GET" }
      );

      if (error) throw error;

      const users: BroadcastUser[] = (data || []).map((u: any) => ({
        user_id: u.user_id,
        display_name: u.display_name || "Usuário",
        email: u.email || "",
      }));

      return users;
    },
  });
}

export function useBroadcastSend() {
  return useMutation({
    mutationFn: async ({
      automation_id,
      users,
    }: {
      automation_id: string;
      users: BroadcastUser[];
    }) => {
      const { data, error } = await supabase.functions.invoke(
        "broadcast-automation-email",
        {
          body: { automation_id, users },
        }
      );

      if (error) throw error;
      return data as { sent: number; failed: number; total: number; errors?: string[] };
    },
    onSuccess: (data) => {
      if (data.failed === 0) {
        toast.success(`${data.sent} e-mail(s) enviado(s) com sucesso!`);
      } else {
        toast.warning(
          `${data.sent} enviado(s), ${data.failed} falha(s) de ${data.total} total`
        );
      }
    },
    onError: (err: any) => {
      toast.error("Erro ao disparar broadcast: " + err.message);
    },
  });
}
