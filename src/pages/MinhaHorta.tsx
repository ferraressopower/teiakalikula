import { useMemo, useState } from "react";
import { Sidebar } from "@/components/Sidebar";
import { Header } from "@/components/Header";
import { Button } from "@/components/ui/button";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Card } from "@/components/ui/card";
import { Plus, Sprout, Calendar, BarChart3, Expand, Trophy } from "lucide-react";
import { useGarden } from "@/hooks/useGarden";
import { GardenMap } from "@/components/garden/GardenMap";
import { AddPlantModal } from "@/components/garden/AddPlantModal";
import { CompostModal } from "@/components/garden/CompostModal";
import { PlantDetailsModal } from "@/components/garden/PlantDetailsModal";
import type { GardenCell } from "@/hooks/useGarden";
import { toast } from "sonner";

export default function MinhaHorta() {
  const {
    garden,
    cells,
    catalog,
    loading,
    plantInCell,
    removeCellPlant,
    expandGarden,
    feedCompost,
  } = useGarden();

  const [addOpen, setAddOpen] = useState(false);
  const [presetCell, setPresetCell] = useState<{ x: number; y: number } | null>(null);
  const [compostOpen, setCompostOpen] = useState(false);
  const [detailsCell, setDetailsCell] = useState<GardenCell | null>(null);

  const plantsById = useMemo(() => {
    const m: Record<string, (typeof catalog)[number]> = {};
    catalog.forEach((p) => (m[p.id] = p));
    return m;
  }, [catalog]);

  const emptyCells = useMemo(() => {
    if (!garden) return [];
    const occupied = new Set(cells.filter((c) => c.plant_id).map((c) => `${c.position_x},${c.position_y}`));
    const cx = Math.floor(garden.grid_cols / 2);
    const cy = Math.floor(garden.grid_rows / 2);
    const out: { x: number; y: number }[] = [];
    for (let y = 0; y < garden.grid_rows; y++) {
      for (let x = 0; x < garden.grid_cols; x++) {
        if (x === cx && y === cy) continue;
        if (!occupied.has(`${x},${y}`)) out.push({ x, y });
      }
    }
    return out;
  }, [cells, garden]);

  const upcoming = useMemo(() => {
    return cells
      .filter((c) => c.plant_id && c.planted_at)
      .map((c) => {
        const p = plantsById[c.plant_id!];
        if (!p) return null;
        const harvest = new Date(new Date(c.planted_at!).getTime() + p.harvest_days * 86400000);
        const daysLeft = Math.ceil((harvest.getTime() - Date.now()) / 86400000);
        return { cell: c, plant: p, harvest, daysLeft };
      })
      .filter(Boolean)
      .sort((a, b) => (a!.daysLeft - b!.daysLeft)) as Array<{
        cell: GardenCell;
        plant: typeof catalog[number];
        harvest: Date;
        daysLeft: number;
      }>;
  }, [cells, plantsById]);

  const handleConfirmPlant = async (plantId: string, x: number, y: number) => {
    try {
      await plantInCell(x, y, plantId);
      toast.success("Planta adicionada à horta! 🌱");
    } catch (e: any) {
      toast.error(e.message || "Erro ao plantar");
    }
  };

  const handleExpand = async () => {
    try {
      await expandGarden();
      toast.success("Horta expandida! 🌿");
    } catch (e: any) {
      toast.error(e.message || "Erro ao expandir");
    }
  };

  const totalPlanted = cells.filter((c) => c.plant_id).length;
  const distinctPlants = new Set(cells.filter((c) => c.plant_id).map((c) => c.plant_id)).size;

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <div className="flex">
        <Sidebar />
        <main className="flex-1 p-4 sm:p-6 max-w-6xl mx-auto w-full">
          <div className="flex items-center justify-between mb-6 flex-wrap gap-3">
            <div className="flex items-center gap-3">
              <div className="h-12 w-12 rounded-xl bg-primary/20 border border-primary/40 flex items-center justify-center">
                <Sprout className="h-6 w-6 text-primary" />
              </div>
              <div>
                <h1 className="text-2xl sm:text-3xl font-bold">Minha Horta</h1>
                <p className="text-sm text-muted-foreground">Cultive hoje, colha um amanhã melhor 🌱</p>
              </div>
            </div>
          </div>

          <Tabs defaultValue="map">
            <TabsList className="mb-4">
              <TabsTrigger value="map" className="gap-2">
                <Sprout className="h-4 w-4" /> Mapa
              </TabsTrigger>
              <TabsTrigger value="calendar" className="gap-2">
                <Calendar className="h-4 w-4" /> Calendário
              </TabsTrigger>
              <TabsTrigger value="progress" className="gap-2">
                <BarChart3 className="h-4 w-4" /> Progresso
              </TabsTrigger>
            </TabsList>

            <TabsContent value="map">
              {loading || !garden ? (
                <div className="text-center py-16 text-muted-foreground">Preparando sua horta...</div>
              ) : (
                <>
                  <GardenMap
                    garden={garden}
                    cells={cells}
                    catalog={catalog}
                    onCellClick={(c) => setDetailsCell(c)}
                    onEmptyClick={(x, y) => {
                      setPresetCell({ x, y });
                      setAddOpen(true);
                    }}
                    onCompostClick={() => setCompostOpen(true)}
                  />
                  <div className="flex justify-center gap-3 mt-4 flex-wrap">
                    <Button onClick={() => setAddOpen(true)} size="lg" className="gap-2">
                      <Plus className="h-5 w-5" /> Adicionar planta
                    </Button>
                    <Button onClick={handleExpand} variant="outline" size="lg" className="gap-2">
                      <Expand className="h-5 w-5" /> Expandir horta
                    </Button>
                  </div>
                </>
              )}
            </TabsContent>

            <TabsContent value="calendar">
              <Card className="p-4">
                <h2 className="text-lg font-bold mb-4 flex items-center gap-2">
                  <Calendar className="h-5 w-5 text-primary" /> Próximas colheitas
                </h2>
                {upcoming.length === 0 ? (
                  <p className="text-muted-foreground text-center py-8">Nenhuma planta cultivada ainda.</p>
                ) : (
                  <div className="space-y-2">
                    {upcoming.map((item) => (
                      <div
                        key={item.cell.id}
                        className="flex items-center justify-between p-3 rounded-lg border border-border hover:border-primary/40 transition-colors"
                      >
                        <div className="flex items-center gap-3">
                          <div className="h-10 w-10 rounded-md bg-muted flex items-center justify-center">
                            {item.plant.image_url ? (
                              <img src={item.plant.image_url} alt={item.plant.name} className="w-full h-full object-cover rounded-md" />
                            ) : (
                              <Sprout className="h-5 w-5 text-primary" />
                            )}
                          </div>
                          <div>
                            <p className="font-semibold">{item.plant.name}</p>
                            <p className="text-xs text-muted-foreground">
                              Colheita em {item.harvest.toLocaleDateString("pt-BR")}
                            </p>
                          </div>
                        </div>
                        <div className="text-right">
                          <p className="font-bold text-primary">{item.daysLeft <= 0 ? "Pronto!" : `${item.daysLeft}d`}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </Card>
            </TabsContent>

            <TabsContent value="progress">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <Card className="p-4">
                  <Sprout className="h-6 w-6 text-primary mb-2" />
                  <p className="text-3xl font-bold">{totalPlanted}</p>
                  <p className="text-sm text-muted-foreground">Plantas cultivadas</p>
                </Card>
                <Card className="p-4">
                  <Trophy className="h-6 w-6 text-amber-400 mb-2" />
                  <p className="text-3xl font-bold">{distinctPlants}</p>
                  <p className="text-sm text-muted-foreground">Variedades diferentes</p>
                </Card>
                <Card className="p-4">
                  <BarChart3 className="h-6 w-6 text-primary mb-2" />
                  <p className="text-3xl font-bold">{garden?.compost_level ?? 0}%</p>
                  <p className="text-sm text-muted-foreground">Nível composteira</p>
                </Card>
              </div>
              <Card className="p-4 mt-4">
                <h3 className="font-bold mb-3">Conquistas</h3>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  {[
                    { key: "first_plant", label: "Primeira Planta", unlocked: totalPlanted >= 1 },
                    { key: "diversity", label: "Diversidade", unlocked: distinctPlants >= 4 },
                    { key: "compost_active", label: "Composteira Ativa", unlocked: (garden?.compost_level ?? 0) >= 70 },
                    { key: "expansion", label: "Expansionista", unlocked: (garden?.grid_cols ?? 0) > 4 },
                  ].map((a) => (
                    <div
                      key={a.key}
                      className={`p-3 rounded-lg border text-center ${
                        a.unlocked ? "border-primary bg-primary/10" : "border-border bg-muted/40 opacity-50"
                      }`}
                    >
                      <Trophy className={`h-6 w-6 mx-auto mb-1 ${a.unlocked ? "text-primary" : "text-muted-foreground"}`} />
                      <p className="text-xs font-semibold">{a.label}</p>
                    </div>
                  ))}
                </div>
              </Card>
            </TabsContent>
          </Tabs>
        </main>
      </div>

      <AddPlantModal
        open={addOpen}
        onClose={() => {
          setAddOpen(false);
          setPresetCell(null);
        }}
        catalog={catalog}
        emptyCells={presetCell ? [presetCell] : emptyCells}
        onConfirm={handleConfirmPlant}
      />

      {garden && (
        <CompostModal
          open={compostOpen}
          onClose={() => setCompostOpen(false)}
          level={garden.compost_level}
          lastFedAt={garden.compost_last_fed_at}
          onFeed={feedCompost}
        />
      )}

      <PlantDetailsModal
        open={!!detailsCell}
        onClose={() => setDetailsCell(null)}
        cell={detailsCell}
        plant={detailsCell?.plant_id ? plantsById[detailsCell.plant_id] : undefined}
        onRemove={async (id) => {
          await removeCellPlant(id);
          toast.success("Planta removida");
        }}
      />
    </div>
  );
}
