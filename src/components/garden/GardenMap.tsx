import { useMemo, useState } from "react";
import { cn } from "@/lib/utils";
import { Recycle, Plus, Sprout, CheckCircle2, AlertCircle, Sparkles } from "lucide-react";
import type { GardenCell, PlantCatalog, Garden } from "@/hooks/useGarden";
import { getCellStatus } from "@/hooks/useGarden";

interface GardenMapProps {
  garden: Garden;
  cells: GardenCell[];
  catalog: PlantCatalog[];
  onCellClick: (cell: GardenCell) => void;
  onEmptyClick: (x: number, y: number) => void;
  onCompostClick: () => void;
}

export function GardenMap({ garden, cells, catalog, onCellClick, onEmptyClick, onCompostClick }: GardenMapProps) {
  const plantsById = useMemo(() => {
    const m: Record<string, PlantCatalog> = {};
    catalog.forEach((p) => (m[p.id] = p));
    return m;
  }, [catalog]);

  const cellsMap = useMemo(() => {
    const m: Record<string, GardenCell> = {};
    cells.forEach((c) => (m[`${c.position_x},${c.position_y}`] = c));
    return m;
  }, [cells]);

  const cols = garden.grid_cols;
  const rows = garden.grid_rows;

  // Determine the center cell(s) for the compost (keyhole garden style)
  const centerX = Math.floor(cols / 2);
  const centerY = Math.floor(rows / 2);
  const isCompostCell = (x: number, y: number) => x === centerX && y === centerY;

  return (
    <div className="relative w-full rounded-2xl bg-gradient-to-br from-green-950/40 via-background to-amber-950/30 border border-primary/20 p-4 sm:p-6 overflow-hidden">
      <div
        className="grid gap-2 max-w-3xl mx-auto"
        style={{ gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))` }}
      >
        {Array.from({ length: rows * cols }).map((_, idx) => {
          const x = idx % cols;
          const y = Math.floor(idx / cols);

          if (isCompostCell(x, y)) {
            return (
              <button
                key={`c-${x}-${y}`}
                onClick={onCompostClick}
                className="aspect-square rounded-full bg-gradient-to-br from-amber-700 via-amber-900 to-stone-900 border-2 border-amber-600/50 flex flex-col items-center justify-center text-amber-100 hover:scale-105 transition-transform shadow-lg shadow-amber-900/50"
              >
                <Recycle className="h-6 w-6 mb-1" />
                <span className="text-[10px] sm:text-xs font-bold">Composteira</span>
                <span className="text-[10px] sm:text-xs text-amber-200">{garden.compost_level}%</span>
              </button>
            );
          }

          const cell = cellsMap[`${x},${y}`];
          const plant = cell?.plant_id ? plantsById[cell.plant_id] : undefined;
          const status = cell ? getCellStatus(cell, plant) : "empty";

          if (!cell?.plant_id) {
            return (
              <button
                key={`e-${x}-${y}`}
                onClick={() => onEmptyClick(x, y)}
                className="aspect-square rounded-lg border-2 border-dashed border-primary/30 bg-stone-900/40 hover:bg-primary/10 hover:border-primary/60 transition-all flex items-center justify-center group"
              >
                <Plus className="h-5 w-5 text-primary/40 group-hover:text-primary group-hover:scale-125 transition-all" />
              </button>
            );
          }

          const planted = cell.planted_at ? new Date(cell.planted_at) : null;
          const daysLeft = planted && plant
            ? Math.max(0, Math.ceil((planted.getTime() + plant.harvest_days * 86400000 - Date.now()) / 86400000))
            : 0;

          return (
            <button
              key={cell.id}
              onClick={() => onCellClick(cell)}
              className={cn(
                "aspect-square rounded-lg p-1 flex flex-col items-center justify-center text-center relative overflow-hidden transition-all hover:scale-105 border-2",
                status === "ready" && "border-red-500/60 bg-red-950/40",
                status === "attention" && "border-amber-500/60 bg-amber-950/40",
                status === "healthy" && "border-green-600/40 bg-green-950/40"
              )}
            >
              {plant?.image_url ? (
                <img src={plant.image_url} alt={plant?.name} className="w-2/3 h-2/3 object-contain" />
              ) : (
                <Sprout className="h-8 w-8 text-green-400" />
              )}
              <span className="text-[10px] font-semibold truncate w-full mt-0.5">{plant?.name}</span>
              <span className="text-[9px] text-muted-foreground">{daysLeft}d</span>
              <span className="absolute top-1 right-1">
                {status === "ready" && <Sparkles className="h-3 w-3 text-red-400" />}
                {status === "attention" && <AlertCircle className="h-3 w-3 text-amber-400" />}
                {status === "healthy" && <CheckCircle2 className="h-3 w-3 text-green-400" />}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
