import { useState } from "react";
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
  const [isLoading, setIsLoading] = useState(true);

  const handleError = () => {
    setImageError(true);
    setIsLoading(false);
    onError?.();
  };

  const handleLoad = () => {
    setIsLoading(false);
    onLoad?.();
  };

  // Se houve erro na imagem ou se a imagem está faltando, usar fallback
  if (imageError || !src) {
    const fallbackImage = generateFallbackThumbnail(groupName, category);
    return (
      <img
        src={fallbackImage}
        alt={alt}
        className={cn(
          "object-cover transition-all duration-300",
          className
        )}
        onLoad={() => onLoad?.()} // Garantir que onLoad seja chamado mesmo para fallback
      />
    );
  }

  return (
    <>
      {/* Loading placeholder que é mostrado apenas no carregamento inicial */}
      {isLoading && (
        <div className={cn(
          "absolute inset-0 bg-gaming-surface animate-pulse rounded z-10",
          "flex items-center justify-center",
          className
        )}>
          <div className="w-8 h-8 border-2 border-gaming-neon-blue border-t-transparent rounded-full animate-spin" />
        </div>
      )}
      <img
        src={src}
        alt={alt}
        onLoad={handleLoad}
        onError={handleError}
        className={cn(
          "object-cover transition-all duration-300",
          !isLoading && "opacity-100", // Sempre visível quando não está carregando
          className
        )}
        style={{ opacity: isLoading ? 0 : 1 }} // Controle direto da opacidade
      />
    </>
  );
}