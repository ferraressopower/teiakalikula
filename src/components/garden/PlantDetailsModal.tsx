import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Trash2, Sprout } from "lucide-react";
import { useState } from "react";
import type { GardenCell, PlantCatalog } from "@/hooks/useGarden";

interface PlantDetailsModalProps {
  open: boolean;
  onClose: () => void;
  cell: GardenCell | null;
  plant: PlantCatalog | undefined;
  onRemove: (cellId: string) => Promise<void>;
}

export function PlantDetailsModal({ open, onClose, cell, plant, onRemove }: PlantDetailsModalProps) {
  const [busy, setBusy] = useState(false);
  if (!cell || !plant) return null;

  const planted = cell.planted_at ? new Date(cell.planted_at) : null;
  const harvestDate = planted ? new Date(planted.getTime() + plant.harvest_days * 86400000) : null;
  const daysLeft = harvestDate ? Math.max(0, Math.ceil((harvestDate.getTime() - Date.now()) / 86400000)) : 0;

  const handleRemove = async () => {
    setBusy(true);
    try {
      await onRemove(cell.id);
      onClose();
    } finally {
      setBusy(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={(v) => !v && onClose()}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Sprout className="h-5 w-5 text-primary" />
            {plant.name}
          </DialogTitle>
        </DialogHeader>
        <div className="space-y-4">
          {plant.image_url && (
            <div className="aspect-video rounded-lg overflow-hidden bg-muted">
              <img src={plant.image_url} alt={plant.name} className="w-full h-full object-cover" />
            </div>
          )}
          {plant.description && <p className="text-sm text-muted-foreground">{plant.description}</p>}
          <div className="grid grid-cols-2 gap-3 text-sm">
            <div className="bg-muted rounded-lg p-3">
              <p className="text-muted-foreground text-xs">Plantado em</p>
              <p className="font-semibold">{planted?.toLocaleDateString("pt-BR")}</p>
            </div>
            <div className="bg-muted rounded-lg p-3">
              <p className="text-muted-foreground text-xs">Colheita prevista</p>
              <p className="font-semibold">{harvestDate?.toLocaleDateString("pt-BR")}</p>
            </div>
          </div>
          <div className="bg-primary/10 border border-primary/30 rounded-lg p-3 text-center">
            <p className="text-2xl font-bold text-primary">
              {daysLeft === 0 ? "Pronto! 🎉" : `${daysLeft} dias`}
            </p>
            <p className="text-xs text-muted-foreground">
              {daysLeft === 0 ? "Pode colher" : "para colheita"}
            </p>
          </div>
          <Button variant="destructive" className="w-full" onClick={handleRemove} disabled={busy}>
            <Trash2 className="h-4 w-4 mr-2" />
            Remover planta
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
