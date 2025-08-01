import { X, ZoomIn, ZoomOut, RotateCw, Download } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { useState } from "react";

interface ImageViewModalProps {
  isOpen: boolean;
  onClose: () => void;
  imageUrl: string;
  imageAlt?: string;
}

export function ImageViewModal({ isOpen, onClose, imageUrl, imageAlt = "Imagem" }: ImageViewModalProps) {
  const [zoom, setZoom] = useState(1);
  const [rotation, setRotation] = useState(0);

  const handleZoomIn = () => {
    setZoom(prev => Math.min(prev + 0.25, 3));
  };

  const handleZoomOut = () => {
    setZoom(prev => Math.max(prev - 0.25, 0.5));
  };

  const handleRotate = () => {
    setRotation(prev => (prev + 90) % 360);
  };

  const handleDownload = () => {
    const link = document.createElement('a');
    link.href = imageUrl;
    link.download = imageAlt.replace(/[^a-z0-9]/gi, '_').toLowerCase() + '.jpg';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const resetView = () => {
    setZoom(1);
    setRotation(0);
  };

  const handleClose = () => {
    resetView();
    onClose();
  };

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="max-w-7xl h-[90vh] bg-gaming-dark/95 border-border/50 p-0 overflow-hidden">
        {/* Controls Header */}
        <div className="absolute top-0 left-0 right-0 z-10 bg-gaming-dark/80 backdrop-blur-sm border-b border-border/50">
          <div className="flex items-center justify-between p-4">
            <div className="flex items-center space-x-2">
              <Button
                variant="ghost"
                size="sm"
                onClick={handleZoomOut}
                disabled={zoom <= 0.5}
                className="text-foreground hover:text-gaming-neon-blue"
              >
                <ZoomOut className="h-4 w-4" />
              </Button>
              <span className="text-sm text-muted-foreground min-w-[60px] text-center">
                {Math.round(zoom * 100)}%
              </span>
              <Button
                variant="ghost"
                size="sm"
                onClick={handleZoomIn}
                disabled={zoom >= 3}
                className="text-foreground hover:text-gaming-neon-blue"
              >
                <ZoomIn className="h-4 w-4" />
              </Button>
              <div className="w-px h-6 bg-border/50 mx-2" />
              <Button
                variant="ghost"
                size="sm"
                onClick={handleRotate}
                className="text-foreground hover:text-gaming-neon-blue"
              >
                <RotateCw className="h-4 w-4" />
              </Button>
              <Button
                variant="ghost"
                size="sm"
                onClick={handleDownload}
                className="text-foreground hover:text-gaming-neon-green"
              >
                <Download className="h-4 w-4" />
              </Button>
            </div>
            <Button
              variant="ghost"
              size="sm"
              onClick={handleClose}
              className="text-foreground hover:text-red-500"
            >
              <X className="h-4 w-4" />
            </Button>
          </div>
        </div>

        {/* Image Container */}
        <div className="w-full h-full flex items-center justify-center p-16 pt-20">
          <div
            className="max-w-full max-h-full overflow-auto"
            style={{
              transform: `scale(${zoom}) rotate(${rotation}deg)`,
              transition: 'transform 0.2s ease-in-out'
            }}
          >
            <img
              src={imageUrl}
              alt={imageAlt}
              className="max-w-full max-h-full object-contain shadow-2xl"
              onDoubleClick={() => setZoom(zoom === 1 ? 2 : 1)}
            />
          </div>
        </div>

        {/* Bottom Info */}
        <div className="absolute bottom-0 left-0 right-0 bg-gaming-dark/80 backdrop-blur-sm border-t border-border/50 p-4">
          <p className="text-sm text-muted-foreground text-center">
            Dica: Clique duas vezes na imagem para ampliar/reduzir
          </p>
        </div>
      </DialogContent>
    </Dialog>
  );
}