import { useState, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Upload, FileText, X } from "lucide-react";
import { toast } from "@/components/ui/sonner";

interface FileUploadModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (file: File) => void;
  groupName: string;
}

export function FileUploadModal({ isOpen, onClose, onSubmit, groupName }: FileUploadModalProps) {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      if (file.type !== "application/pdf") {
        toast("Formato não suportado", {
          description: "Apenas arquivos PDF são aceitos no momento."
        });
        return;
      }
      
      if (file.size > 10 * 1024 * 1024) { // 10MB limit
        toast("Arquivo muito grande", {
          description: "O arquivo deve ter no máximo 10MB."
        });
        return;
      }
      
      setSelectedFile(file);
    }
  };

  const handleDrop = (event: React.DragEvent) => {
    event.preventDefault();
    setIsDragging(false);
    
    const file = event.dataTransfer.files[0];
    if (file) {
      if (file.type !== "application/pdf") {
        toast("Formato não suportado", {
          description: "Apenas arquivos PDF são aceitos no momento."
        });
        return;
      }
      
      if (file.size > 10 * 1024 * 1024) {
        toast("Arquivo muito grande", {
          description: "O arquivo deve ter no máximo 10MB."
        });
        return;
      }
      
      setSelectedFile(file);
    }
  };

  const handleDragOver = (event: React.DragEvent) => {
    event.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleSubmit = () => {
    if (selectedFile) {
      onSubmit(selectedFile);
      toast("Arquivo enviado com sucesso!", {
        description: `${selectedFile.name} foi adicionado ao espaço ${groupName}.`
      });
      handleClose();
    }
  };

  const handleClose = () => {
    setSelectedFile(null);
    setIsDragging(false);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
    onClose();
  };

  const removeFile = () => {
    setSelectedFile(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-md bg-gaming-surface border-gaming-accent">
        <DialogHeader>
          <DialogTitle className="text-xl font-bold text-gaming-neon-blue">
            Enviar Arquivo para o Espaço
          </DialogTitle>
        </DialogHeader>
        
        <div className="space-y-6">
          {!selectedFile ? (
            <Card 
              className={`bg-gaming-dark border-2 border-dashed transition-colors cursor-pointer ${
                isDragging 
                  ? "border-gaming-neon-blue bg-gaming-neon-blue/5" 
                  : "border-gaming-accent hover:border-gaming-neon-blue/50"
              }`}
              onDrop={handleDrop}
              onDragOver={handleDragOver}
              onDragLeave={handleDragLeave}
              onClick={() => fileInputRef.current?.click()}
            >
              <CardContent className="p-8 text-center">
                <Upload className="h-12 w-12 text-gaming-neon-blue mx-auto mb-4" />
                <h3 className="text-lg font-medium mb-2">
                  Escolha um arquivo ou arraste aqui
                </h3>
                <p className="text-sm text-muted-foreground mb-4">
                  Formatos aceitos: PDF (máximo 10MB)
                </p>
                <Button variant="outline" size="sm" className="border-gaming-accent text-gaming-neon-blue hover:bg-gaming-neon-blue/10">
                  Selecionar Arquivo
                </Button>
              </CardContent>
            </Card>
          ) : (
            <Card className="bg-gaming-dark border-gaming-accent">
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <div className="w-10 h-10 bg-gaming-neon-blue/20 rounded-lg flex items-center justify-center">
                      <FileText className="h-5 w-5 text-gaming-neon-blue" />
                    </div>
                    <div>
                      <h4 className="font-medium">{selectedFile.name}</h4>
                      <p className="text-sm text-muted-foreground">
                        {formatFileSize(selectedFile.size)}
                      </p>
                    </div>
                  </div>
                  <Button 
                    size="sm" 
                    variant="ghost" 
                    onClick={removeFile}
                    className="text-muted-foreground hover:text-red-400 hover:bg-red-400/10"
                  >
                    <X className="h-4 w-4" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          )}

          <input
            ref={fileInputRef}
            type="file"
            accept=".pdf"
            onChange={handleFileSelect}
            className="hidden"
          />
          
          <div className="flex justify-end space-x-3">
            <Button variant="outline" onClick={handleClose}>
              Cancelar
            </Button>
            <Button 
              variant="gaming" 
              onClick={handleSubmit}
              disabled={!selectedFile}
            >
              Enviar Arquivo
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}