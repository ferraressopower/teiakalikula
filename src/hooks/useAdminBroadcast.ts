import { useQuery, useMutation } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

export interface BroadcastUser {
  user_id: string;
  email: string;
  display_name: string;
}

export interface BroadcastProgress {
  currentBatch: number;
  totalBatches: number;
  sent: number;
  failed: number;
}

function chunkArray<T>(arr: T[], size: number): T[][] {
  const chunks: T[][] = [];
  for (let i = 0; i < arr.length; i += size) {
    chunks.push(arr.slice(i, i + size));
  }
  return chunks;
}

export function useBroadcastUsers() {
  return useQuery({
    queryKey: ["broadcast-users"],
    queryFn: async () => {
      const { data: sessionData } = await supabase.auth.getSession();
      const accessToken = sessionData?.session?.access_token;
      if (!accessToken) throw new Error("Não autenticado");

      const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
      const anonKey = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY;

      const response = await fetch(
        `${supabaseUrl}/functions/v1/broadcast-automation-email`,
        {
          method: "GET",
          headers: {
            Authorization: `Bearer ${accessToken}`,
            apikey: anonKey,
          },
        }
      );

      if (!response.ok) {
        const err = await response.json();
        throw new Error(err?.error || `Erro ${response.status}`);
      }

      const data = await response.json();

      const users: BroadcastUser[] = (data || []).map((u: any) => ({
        user_id: u.user_id,
        display_name: u.display_name || "Usuário",
        email: u.email || "",
      }));

      return users;
    },
  });
}

const BATCH_SIZE = 10;

export function useBroadcastSend(onProgress?: (progress: BroadcastProgress) => void) {
  return useMutation({
    mutationFn: async ({
      automation_id,
      users,
    }: {
      automation_id: string;
      users: BroadcastUser[];
    }) => {
      const chunks = chunkArray(users, BATCH_SIZE);
      let totalSent = 0;
      let totalFailed = 0;
      let totalScheduled = 0;
      const allErrors: string[] = [];

      for (let i = 0; i < chunks.length; i++) {
        onProgress?.({
          currentBatch: i + 1,
          totalBatches: chunks.length,
          sent: totalSent,
          failed: totalFailed,
        });

        const { data, error } = await supabase.functions.invoke(
          "broadcast-automation-email",
          { body: { automation_id, users: chunks[i] } }
        );

        if (error) {
          totalFailed += chunks[i].length;
          allErrors.push(`Lote ${i + 1}: ${error.message}`);
          continue;
        }

        const result = data as { sent: number; failed: number; scheduled?: number; errors?: string[] };
        totalSent += result.sent || 0;
        totalFailed += result.failed || 0;
        totalScheduled += result.scheduled || 0;
        if (result.errors) allErrors.push(...result.errors);
      }

      return {
        sent: totalSent,
        failed: totalFailed,
        scheduled: totalScheduled,
        total: users.length,
        errors: allErrors.slice(0, 10),
      };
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
