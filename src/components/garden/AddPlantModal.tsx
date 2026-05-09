import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Sprout } from "lucide-react";
import type { PlantCatalog } from "@/hooks/useGarden";

interface AddPlantModalProps {
  open: boolean;
  onClose: () => void;
  catalog: PlantCatalog[];
  emptyCells: { x: number; y: number }[];
  onConfirm: (plantId: string, x: number, y: number) => Promise<void>;
}

export function AddPlantModal({ open, onClose, catalog, emptyCells, onConfirm }: AddPlantModalProps) {
  const [step, setStep] = useState<"plant" | "cell">("plant");
  const [selectedPlant, setSelectedPlant] = useState<PlantCatalog | null>(null);
  const [busy, setBusy] = useState(false);

  const handleClose = () => {
    setStep("plant");
    setSelectedPlant(null);
    onClose();
  };

  const pickCell = async (cell: { x: number; y: number }) => {
    if (!selectedPlant) return;
    setBusy(true);
    try {
      await onConfirm(selectedPlant.id, cell.x, cell.y);
      handleClose();
    } finally {
      setBusy(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={(v) => !v && handleClose()}>
      <DialogContent className="max-w-2xl max-h-[85vh] overflow-hidden flex flex-col">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Sprout className="h-5 w-5 text-primary" />
            {step === "plant" ? "Escolha uma planta" : `Onde plantar ${selectedPlant?.name}?`}
          </DialogTitle>
        </DialogHeader>

        {step === "plant" && (
          <ScrollArea className="flex-1 pr-2">
            {catalog.length === 0 ? (
              <p className="text-center text-muted-foreground py-8">
                Nenhuma planta cadastrada. Peça ao admin para adicionar plantas no catálogo.
              </p>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                {catalog.map((p) => (
                  <button
                    key={p.id}
                    onClick={() => {
                      setSelectedPlant(p);
                      setStep("cell");
                    }}
                    className="border border-border rounded-lg p-3 hover:border-primary hover:bg-primary/5 transition-all text-left"
                  >
                    <div className="aspect-square bg-muted rounded-md flex items-center justify-center mb-2 overflow-hidden">
                      {p.image_url ? (
                        <img src={p.image_url} alt={p.name} className="w-full h-full object-cover" />
                      ) : (
                        <Sprout className="h-10 w-10 text-primary/60" />
                      )}
                    </div>
                    <p className="font-semibold text-sm">{p.name}</p>
                    <p className="text-xs text-muted-foreground">{p.harvest_days} dias</p>
                  </button>
                ))}
              </div>
            )}
          </ScrollArea>
        )}

        {step === "cell" && (
          <ScrollArea className="flex-1 pr-2">
            {emptyCells.length === 0 ? (
              <p className="text-center text-muted-foreground py-8">
                Sua horta está cheia. Expanda para liberar mais espaço!
              </p>
            ) : (
              <div className="grid grid-cols-4 sm:grid-cols-6 gap-2">
                {emptyCells.map((cell) => (
                  <button
                    key={`${cell.x}-${cell.y}`}
                    disabled={busy}
                    onClick={() => pickCell(cell)}
                    className="aspect-square border-2 border-dashed border-primary/40 rounded-md hover:bg-primary/10 hover:border-primary transition-all flex items-center justify-center text-xs text-muted-foreground"
                  >
                    {cell.x + 1},{cell.y + 1}
                  </button>
                ))}
              </div>
            )}
            <div className="mt-4 flex justify-between">
              <Button variant="ghost" onClick={() => setStep("plant")}>
                ← Trocar planta
              </Button>
            </div>
          </ScrollArea>
        )}
      </DialogContent>
    </Dialog>
  );
}
