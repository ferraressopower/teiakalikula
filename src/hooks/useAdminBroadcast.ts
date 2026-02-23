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
      // Fetch profiles
      const { data: profiles, error: profilesErr } = await supabase
        .from("profiles")
        .select("user_id, display_name")
        .order("display_name", { ascending: true });

      if (profilesErr) throw profilesErr;

      // Fetch emails from admin_external_users (synced user data)
      const { data: externalUsers, error: extErr } = await supabase
        .from("admin_external_users")
        .select("user_id, email, display_name");

      if (extErr) throw extErr;

      // Build a map of user_id -> email from external_users
      const emailMap = new Map<string, string>();
      (externalUsers || []).forEach((eu: any) => {
        if (eu.email) emailMap.set(eu.user_id, eu.email);
      });

      // Merge profiles with emails
      const users: BroadcastUser[] = (profiles || [])
        .filter((p: any) => emailMap.has(p.user_id))
        .map((p: any) => ({
          user_id: p.user_id,
          display_name: p.display_name || "Usuário",
          email: emailMap.get(p.user_id) || "",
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
