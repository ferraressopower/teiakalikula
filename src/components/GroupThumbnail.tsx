import { useState, useMemo } from "react";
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
  const fallbackImage = useMemo(() => generateFallbackThumbnail(groupName, category), [groupName, category]);

  const handleError = () => {
    setImageError(true);
    onError?.();
  };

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
        onLoad={() => onLoad?.()}
        draggable={false}
      />
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      onError={handleError}
      onLoad={() => onLoad?.()}
      className={cn(
        "object-cover",
        className
      )}
      draggable={false}
    />
  );
}