
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";

export interface Group {
  id: string;
  name: string;
}

export function useGroups() {
  const [groups, setGroups] = useState<Group[]>([]);

  useEffect(() => {
    let mounted = true;
    supabase
      .from("groups")
      .select("id, name")
      .then(({ data, error }) => {
        if (error) {
          console.log("Erro ao carregar grupos:", error);
          return;
        }
        if (mounted) setGroups((data as Group[]) || []);
      });

    return () => {
      mounted = false;
    };
  }, []);

  return { groups };
}
