import { useEffect, useState, useCallback } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";

export interface PlantCatalog {
  id: string;
  name: string;
  image_url: string | null;
  icon: string | null;
  harvest_days: number;
  description: string | null;
  is_active: boolean;
}

export interface GardenCell {
  id: string;
  garden_id: string;
  position_x: number;
  position_y: number;
  plant_id: string | null;
  planted_at: string | null;
  notes: string | null;
}

export interface Garden {
  id: string;
  user_id: string;
  grid_cols: number;
  grid_rows: number;
  compost_level: number;
  compost_last_fed_at: string | null;
  compost_last_decay_at: string;
}

export function useGarden() {
  const { user } = useAuth();
  const [garden, setGarden] = useState<Garden | null>(null);
  const [cells, setCells] = useState<GardenCell[]>([]);
  const [catalog, setCatalog] = useState<PlantCatalog[]>([]);
  const [loading, setLoading] = useState(true);

  const ensureGarden = useCallback(async () => {
    if (!user) return null;
    const { data: existing } = await supabase
      .from("user_gardens")
      .select("*")
      .eq("user_id", user.id)
      .maybeSingle();

    if (existing) return existing as Garden;

    const { data: created, error } = await supabase
      .from("user_gardens")
      .insert({ user_id: user.id })
      .select()
      .single();
    if (error) throw error;
    return created as Garden;
  }, [user]);

  const load = useCallback(async () => {
    if (!user) return;
    setLoading(true);
    try {
      const g = await ensureGarden();
      if (!g) return;
      setGarden(g);

      const [{ data: cellsData }, { data: catData }] = await Promise.all([
        supabase.from("user_garden_cells").select("*").eq("garden_id", g.id),
        supabase.from("garden_plants_catalog").select("*").eq("is_active", true).order("display_order"),
      ]);
      setCells((cellsData as GardenCell[]) || []);
      setCatalog((catData as PlantCatalog[]) || []);
    } finally {
      setLoading(false);
    }
  }, [user, ensureGarden]);

  useEffect(() => {
    load();
  }, [load]);

  const plantInCell = useCallback(
    async (x: number, y: number, plantId: string) => {
      if (!garden || !user) return;
      const { data, error } = await supabase
        .from("user_garden_cells")
        .upsert(
          {
            garden_id: garden.id,
            user_id: user.id,
            position_x: x,
            position_y: y,
            plant_id: plantId,
            planted_at: new Date().toISOString(),
          },
          { onConflict: "garden_id,position_x,position_y" }
        )
        .select()
        .single();
      if (error) throw error;
      setCells((prev) => {
        const filtered = prev.filter((c) => !(c.position_x === x && c.position_y === y));
        return [...filtered, data as GardenCell];
      });
    },
    [garden, user]
  );

  const removeCellPlant = useCallback(async (cellId: string) => {
    const { error } = await supabase
      .from("user_garden_cells")
      .update({ plant_id: null, planted_at: null })
      .eq("id", cellId);
    if (error) throw error;
    setCells((prev) => prev.map((c) => (c.id === cellId ? { ...c, plant_id: null, planted_at: null } : c)));
  }, []);

  const expandGarden = useCallback(async () => {
    if (!garden) return;
    const newCols = garden.grid_cols + 1;
    const newRows = garden.grid_rows + 1;
    const { data, error } = await supabase
      .from("user_gardens")
      .update({ grid_cols: newCols, grid_rows: newRows })
      .eq("id", garden.id)
      .select()
      .single();
    if (error) throw error;
    setGarden(data as Garden);
  }, [garden]);

  const feedCompost = useCallback(async () => {
    if (!garden) return;
    const { data, error } = await supabase.rpc("feed_compost", { p_garden_id: garden.id });
    if (error) throw error;
    setGarden((g) => (g ? { ...g, compost_level: data as number, compost_last_fed_at: new Date().toISOString() } : g));
    return data as number;
  }, [garden]);

  return {
    garden,
    cells,
    catalog,
    loading,
    reload: load,
    plantInCell,
    removeCellPlant,
    expandGarden,
    feedCompost,
  };
}

export function getCellStatus(cell: GardenCell, plant: PlantCatalog | undefined): "empty" | "healthy" | "attention" | "ready" {
  if (!cell.plant_id || !cell.planted_at || !plant) return "empty";
  const planted = new Date(cell.planted_at).getTime();
  const now = Date.now();
  const elapsedDays = (now - planted) / (1000 * 60 * 60 * 24);
  const ratio = elapsedDays / plant.harvest_days;
  if (ratio >= 1) return "ready";
  if (ratio >= 0.75) return "attention";
  return "healthy";
}
