import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Recycle } from "lucide-react";
import { useState } from "react";

interface CompostModalProps {
  open: boolean;
  onClose: () => void;
  level: number;
  lastFedAt: string | null;
  onFeed: () => Promise<number | undefined>;
}

export function CompostModal({ open, onClose, level, lastFedAt, onFeed }: CompostModalProps) {
  const [busy, setBusy] = useState(false);
  const [currentLevel, setCurrentLevel] = useState(level);

  const handleFeed = async () => {
    setBusy(true);
    try {
      const newLevel = await onFeed();
      if (typeof newLevel === "number") setCurrentLevel(newLevel);
    } finally {
      setBusy(false);
    }
  };

  const displayLevel = currentLevel ?? level;

  const fedToday =
    lastFedAt && new Date(lastFedAt).toDateString() === new Date().toDateString();

  return (
    <Dialog open={open} onOpenChange={(v) => !v && onClose()}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Recycle className="h-5 w-5 text-primary" />
            Composteira
          </DialogTitle>
        </DialogHeader>
        <div className="space-y-4">
          <div className="text-center py-4">
            <div className="text-5xl font-bold text-primary">{displayLevel}%</div>
            <p className="text-sm text-muted-foreground mt-2">Nível de nutrientes</p>
          </div>
          <Progress value={displayLevel} className="h-3" />
          <p className="text-sm text-muted-foreground text-center">
            {displayLevel > 70
              ? "Ótimo! Continue alimentando."
              : displayLevel > 30
              ? "Sua composteira está pedindo atenção."
              : "Sua composteira sente sua falta 🌱"}
          </p>
          <Button
            onClick={handleFeed}
            disabled={busy || fedToday}
            className="w-full"
            size="lg"
          >
            {fedToday ? "Já alimentou hoje 🌿" : "+ Alimentei hoje"}
          </Button>
          {lastFedAt && (
            <p className="text-xs text-center text-muted-foreground">
              Última alimentação: {new Date(lastFedAt).toLocaleDateString("pt-BR")}
            </p>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
