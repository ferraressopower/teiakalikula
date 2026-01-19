import { useState, useEffect, useCallback } from 'react';
import { ChevronLeft, ChevronRight, Pencil } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useUserPermissions } from '@/hooks/useUserPermissions';
import { MemberBanner } from '@/hooks/useMemberArea';
import { useNavigate } from 'react-router-dom';

interface BannerSliderProps {
  banners: MemberBanner[];
  onEditClick?: () => void;
}

export function BannerSlider({ banners, onEditClick }: BannerSliderProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isHovered, setIsHovered] = useState(false);
  const { permissions } = useUserPermissions();
  const navigate = useNavigate();

  const goToNext = useCallback(() => {
    setCurrentIndex((prev) => (prev + 1) % banners.length);
  }, [banners.length]);

  const goToPrev = useCallback(() => {
    setCurrentIndex((prev) => (prev - 1 + banners.length) % banners.length);
  }, [banners.length]);

  // Autoplay
  useEffect(() => {
    if (banners.length <= 1 || isHovered) return;

    const interval = setInterval(goToNext, 5000);
    return () => clearInterval(interval);
  }, [banners.length, isHovered, goToNext]);

  const handleBannerClick = (banner: MemberBanner) => {
    if (banner.link_url) {
      if (banner.link_url.startsWith('/')) {
        navigate(banner.link_url);
      } else {
        window.open(banner.link_url, '_blank');
      }
    }
  };

  if (banners.length === 0) {
    return (
      <div className="relative w-full h-48 md:h-64 lg:h-80 bg-gradient-to-r from-primary/20 to-primary/10 rounded-xl flex items-center justify-center">
        <p className="text-muted-foreground">Nenhum banner configurado</p>
        {permissions.isAdmin && onEditClick && (
          <Button
            size="icon"
            variant="secondary"
            className="absolute top-4 right-4"
            onClick={onEditClick}
          >
            <Pencil className="h-4 w-4" />
          </Button>
        )}
      </div>
    );
  }

  return (
    <div
      className="relative w-full h-48 md:h-64 lg:h-80 rounded-xl overflow-hidden group"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      {/* Banners */}
      <div
        className="flex h-full transition-transform duration-500 ease-out"
        style={{ transform: `translateX(-${currentIndex * 100}%)` }}
      >
        {banners.map((banner) => (
          <div
            key={banner.id}
            className="min-w-full h-full relative cursor-pointer"
            onClick={() => handleBannerClick(banner)}
          >
            <img
              src={banner.image_url}
              alt={banner.title}
              className="w-full h-full object-cover"
            />
            {/* Overlay gradient - smooth fade to background */}
            <div className="absolute inset-0 bg-gradient-to-t from-background via-background/50 via-15% to-transparent" />
            {/* Title */}
            <div className="absolute bottom-6 left-6 right-6">
              <h2 className="text-white text-xl md:text-2xl lg:text-3xl font-bold drop-shadow-lg">
                {banner.title}
              </h2>
            </div>
          </div>
        ))}
      </div>

      {/* Navigation Arrows */}
      {banners.length > 1 && (
        <>
          <Button
            size="icon"
            variant="secondary"
            className="absolute left-4 top-1/2 -translate-y-1/2 opacity-0 group-hover:opacity-100 transition-opacity bg-background/80 backdrop-blur-sm"
            onClick={(e) => {
              e.stopPropagation();
              goToPrev();
            }}
          >
            <ChevronLeft className="h-5 w-5" />
          </Button>
          <Button
            size="icon"
            variant="secondary"
            className="absolute right-4 top-1/2 -translate-y-1/2 opacity-0 group-hover:opacity-100 transition-opacity bg-background/80 backdrop-blur-sm"
            onClick={(e) => {
              e.stopPropagation();
              goToNext();
            }}
          >
            <ChevronRight className="h-5 w-5" />
          </Button>
        </>
      )}

      {/* Dots Indicator */}
      {banners.length > 1 && (
        <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex gap-2">
          {banners.map((_, index) => (
            <button
              key={index}
              className={`w-2 h-2 rounded-full transition-all ${
                index === currentIndex
                  ? 'bg-white w-6'
                  : 'bg-white/50 hover:bg-white/75'
              }`}
              onClick={(e) => {
                e.stopPropagation();
                setCurrentIndex(index);
              }}
            />
          ))}
        </div>
      )}

      {/* Admin Edit Button */}
      {permissions.isAdmin && onEditClick && (
        <Button
          size="icon"
          variant="secondary"
          className="absolute top-4 right-4 opacity-0 group-hover:opacity-100 transition-opacity bg-background/80 backdrop-blur-sm"
          onClick={(e) => {
            e.stopPropagation();
            onEditClick();
          }}
        >
          <Pencil className="h-4 w-4" />
        </Button>
      )}
    </div>
  );
}
