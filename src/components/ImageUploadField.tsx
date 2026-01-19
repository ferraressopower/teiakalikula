import { useState, useRef, useCallback, useEffect } from 'react';
import { Upload, X, Image as ImageIcon, Loader2, Move, Save } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Slider } from '@/components/ui/slider';
import { uploadResizedImage, ImageDimensions } from '@/utils/imageUpload';
import { cn } from '@/lib/utils';

// Helper to extract numeric position from "center XX%"
const parsePositionY = (pos: string): number => {
  const match = pos.match(/(\d+)%/);
  return match ? parseInt(match[1], 10) : 50;
};
interface ImageUploadFieldProps {
  label: string;
  dimensions: ImageDimensions;
  folder: 'banners' | 'courses';
  value: string;
  onChange: (url: string) => void;
  placeholder?: string;
  /** Enable position adjustment for the preview */
  allowPositionAdjust?: boolean;
  /** Object position value (e.g., "center", "50% 30%") */
  objectPosition?: string;
  onPositionChange?: (position: string) => void;
}

export function ImageUploadField({
  label,
  dimensions,
  folder,
  value,
  onChange,
  placeholder = 'https://...',
  allowPositionAdjust = true,
  objectPosition = 'center',
  onPositionChange
}: ImageUploadFieldProps) {
  const [isUploading, setIsUploading] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [showUrlInput, setShowUrlInput] = useState(false);
  const [showPositionAdjust, setShowPositionAdjust] = useState(false);
  const [positionY, setPositionY] = useState(() => parsePositionY(objectPosition));
  const [hasUnsavedPosition, setHasUnsavedPosition] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Sync positionY when objectPosition prop changes
  useEffect(() => {
    setPositionY(parsePositionY(objectPosition));
    setHasUnsavedPosition(false);
  }, [objectPosition]);

  const handleFileSelect = useCallback(async (file: File) => {
    if (!file.type.startsWith('image/')) {
      return;
    }

    setIsUploading(true);
    try {
      const url = await uploadResizedImage(
        file,
        folder,
        dimensions.width,
        dimensions.height
      );
      if (url) {
        onChange(url);
        setPositionY(50); // Reset position on new image
      }
    } finally {
      setIsUploading(false);
    }
  }, [folder, dimensions, onChange]);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    
    const file = e.dataTransfer.files[0];
    if (file) {
      handleFileSelect(file);
    }
  }, [handleFileSelect]);

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  }, []);

  const handleFileInputChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      handleFileSelect(file);
    }
  }, [handleFileSelect]);

  const handleClear = useCallback(() => {
    onChange('');
    setPositionY(50);
    setShowPositionAdjust(false);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  }, [onChange]);

  const handlePositionChange = useCallback((values: number[]) => {
    const newY = values[0];
    setPositionY(newY);
    setHasUnsavedPosition(true);
  }, []);

  const handleSavePosition = useCallback(() => {
    if (onPositionChange) {
      onPositionChange(`center ${positionY}%`);
      setHasUnsavedPosition(false);
      setShowPositionAdjust(false);
    }
  }, [positionY, onPositionChange]);

  const currentObjectPosition = `center ${positionY}%`;

  return (
    <div className="space-y-2">
      <Label>{label}</Label>
      
      {/* Dimension hint */}
      <div className="flex items-center gap-2 text-xs">
        <span className="px-2 py-1 bg-primary/10 rounded text-primary font-medium">
          {dimensions.width} x {dimensions.height} px
        </span>
        <span className="text-muted-foreground">Tamanho ideal</span>
      </div>

      {/* Preview or Upload Area */}
      {value ? (
        <div className="space-y-2">
          <div className="relative rounded-lg overflow-hidden border bg-muted">
            <img
              src={value}
              alt="Preview"
              className="w-full h-32 object-cover transition-all"
              style={{ objectPosition: currentObjectPosition }}
            />
            <div className="absolute top-2 right-2 flex gap-1">
              {allowPositionAdjust && (
                <Button
                  type="button"
                  variant="secondary"
                  size="icon"
                  className="h-8 w-8"
                  onClick={() => setShowPositionAdjust(!showPositionAdjust)}
                  title="Ajustar posição"
                >
                  <Move className="h-4 w-4" />
                </Button>
              )}
              <Button
                type="button"
                variant="destructive"
                size="icon"
                className="h-8 w-8"
                onClick={handleClear}
              >
                <X className="h-4 w-4" />
              </Button>
            </div>
          </div>
          
          {/* Position Adjustment Slider */}
          {showPositionAdjust && (
            <div className="p-3 rounded-lg border bg-muted/50 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium">Ajustar posição vertical</span>
                <span className="text-xs text-muted-foreground">
                  {positionY === 0 ? 'Topo' : positionY === 50 ? 'Centro' : positionY === 100 ? 'Base' : `${positionY}%`}
                </span>
              </div>
              <div className="flex items-center gap-3">
                <span className="text-xs text-muted-foreground">Topo</span>
                <Slider
                  value={[positionY]}
                  onValueChange={handlePositionChange}
                  min={0}
                  max={100}
                  step={5}
                  className="flex-1"
                />
                <span className="text-xs text-muted-foreground">Base</span>
              </div>
              {/* Save Position Button */}
              <Button 
                size="sm" 
                className="w-full"
                onClick={handleSavePosition}
                disabled={!hasUnsavedPosition}
              >
                <Save className="h-4 w-4 mr-2" />
                Salvar Posição
              </Button>
            </div>
          )}
        </div>
      ) : (
        <div
          onDrop={handleDrop}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          className={cn(
            "relative flex flex-col items-center justify-center gap-2 rounded-lg border-2 border-dashed p-6 transition-colors cursor-pointer",
            isDragging
              ? "border-primary bg-primary/5"
              : "border-muted-foreground/25 hover:border-primary/50",
            isUploading && "pointer-events-none opacity-60"
          )}
          onClick={() => fileInputRef.current?.click()}
        >
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            onChange={handleFileInputChange}
            className="hidden"
          />

          {isUploading ? (
            <>
              <Loader2 className="h-8 w-8 animate-spin text-primary" />
              <span className="text-sm text-muted-foreground">Redimensionando e enviando...</span>
            </>
          ) : (
            <>
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-muted">
                <Upload className="h-6 w-6 text-muted-foreground" />
              </div>
              <div className="text-center">
                <span className="text-sm font-medium">Arraste uma imagem ou clique aqui</span>
                <p className="text-xs text-muted-foreground mt-1">
                  A imagem será redimensionada automaticamente
                </p>
              </div>
            </>
          )}
        </div>
      )}

      {/* URL Input Toggle */}
      <div className="flex items-center gap-2">
        <Button
          type="button"
          variant="ghost"
          size="sm"
          onClick={() => setShowUrlInput(!showUrlInput)}
          className="text-xs"
        >
          <ImageIcon className="h-3 w-3 mr-1" />
          {showUrlInput ? 'Ocultar URL' : 'Ou usar URL externa'}
        </Button>
      </div>

      {/* URL Input */}
      {showUrlInput && (
        <Input
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          className="text-sm"
        />
      )}
    </div>
  );
}
