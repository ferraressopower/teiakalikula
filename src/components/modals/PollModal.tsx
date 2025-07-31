import { useState } from "react";
import { Plus, X, BarChart3 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";

interface PollModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (data: { title: string; options: string[]; multipleChoice: boolean }) => void;
}

export function PollModal({ isOpen, onClose, onSubmit }: PollModalProps) {
  const [title, setTitle] = useState("");
  const [options, setOptions] = useState(["", ""]);
  const [multipleChoice, setMultipleChoice] = useState(false);

  const addOption = () => {
    if (options.length < 5) {
      setOptions([...options, ""]);
    }
  };

  const removeOption = (index: number) => {
    if (options.length > 2) {
      setOptions(options.filter((_, i) => i !== index));
    }
  };

  const updateOption = (index: number, value: string) => {
    const newOptions = [...options];
    newOptions[index] = value;
    setOptions(newOptions);
  };

  const handleSubmit = () => {
    const validOptions = options.filter(option => option.trim());
    if (title.trim() && validOptions.length >= 2) {
      onSubmit({ title, options: validOptions, multipleChoice });
      setTitle("");
      setOptions(["", ""]);
      setMultipleChoice(false);
      onClose();
    }
  };

  const isValid = title.trim() && options.filter(option => option.trim()).length >= 2;

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="bg-gaming-surface border-border/50 max-w-2xl">
        <DialogHeader>
          <DialogTitle className="flex items-center space-x-2">
            <BarChart3 className="h-5 w-5 text-gaming-neon-green" />
            <span>Criar Enquete</span>
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-6">
          <div className="space-y-2">
            <Label htmlFor="poll-title">Título da Enquete</Label>
            <Input
              id="poll-title"
              placeholder="Digite sua pergunta..."
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="bg-gaming-dark border-border/50 focus:border-primary"
            />
          </div>

          <div className="space-y-4">
            <Label>Opções de Resposta</Label>
            {options.map((option, index) => (
              <div key={index} className="flex items-center space-x-2">
                <Input
                  placeholder={`Opção ${index + 1}`}
                  value={option}
                  onChange={(e) => updateOption(index, e.target.value)}
                  className="bg-gaming-dark border-border/50 focus:border-primary"
                />
                {options.length > 2 && (
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => removeOption(index)}
                    className="text-destructive hover:text-destructive hover:bg-destructive/10"
                  >
                    <X className="h-4 w-4" />
                  </Button>
                )}
              </div>
            ))}
            
            {options.length < 5 && (
              <Button
                variant="outline"
                onClick={addOption}
                className="w-full border-dashed"
              >
                <Plus className="h-4 w-4 mr-2" />
                Adicionar Opção
              </Button>
            )}
          </div>

          <div className="flex items-center justify-between p-4 bg-gaming-dark rounded-lg border border-border/50">
            <div className="space-y-1">
              <Label htmlFor="multiple-choice">Múltipla Escolha</Label>
              <p className="text-sm text-muted-foreground">
                Permitir que os usuários selecionem mais de uma opção
              </p>
            </div>
            <Switch
              id="multiple-choice"
              checked={multipleChoice}
              onCheckedChange={setMultipleChoice}
            />
          </div>

          <div className="flex justify-end space-x-2">
            <Button variant="outline" onClick={onClose}>
              Cancelar
            </Button>
            <Button
              variant="gaming"
              onClick={handleSubmit}
              disabled={!isValid}
            >
              Criar Enquete
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}