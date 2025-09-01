
import { useState, useMemo, useCallback } from "react";
import { cn } from "@/lib/utils";
import { generateFallbackThumbnail } from "@/utils/imageUtils";

interface GroupThumbnailProps {
  src: string;
  alt: string;
  groupName: string;
  category: string;
  className?: string;
  onLoad?: () => void;
  onError?: () => void;
}

export function GroupThumbnail({ 
  src, 
  alt, 
  groupName, 
  category, 
  className,
  onLoad,
  onError
}: GroupThumbnailProps) {
  const [imageError, setImageError] = useState(false);
  const [isLoaded, setIsLoaded] = useState(false);
  
  // Memoizar o fallback para evitar recálculos
  const fallbackImage = useMemo(() => 
    generateFallbackThumbnail(groupName, category), 
    [groupName, category]
  );

  const handleError = useCallback(() => {
    if (!imageError) { // Evitar múltiplos erros
      setImageError(true);
      onError?.();
    }
  }, [imageError, onError]);

  const handleLoad = useCallback(() => {
    if (!isLoaded) { // Evitar múltiplos loads
      setIsLoaded(true);
      onLoad?.();
    }
  }, [isLoaded, onLoad]);

  // Resetar estados quando a imagem mudar
  useState(() => {
    setImageError(false);
    setIsLoaded(false);
  });

  // Se houve erro na imagem ou se a imagem está faltando, usar fallback
  if (imageError || !src) {
    return (
      <img
        src={fallbackImage}
        alt={alt}
        className={cn(
          "object-cover",
          className
        )}
        onLoad={handleLoad}
        draggable={false}
      />
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      onError={handleError}
      onLoad={handleLoad}
      className={cn(
        "object-cover",
        className
      )}
      draggable={false}
    />
  );
}
