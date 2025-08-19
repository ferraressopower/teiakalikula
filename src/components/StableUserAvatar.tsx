import React, { useEffect, useMemo, useRef, useState } from "react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { useUserProfileContext } from "@/contexts/UserProfileContext";

// Simple in-memory cache to remember URLs that already loaded
const loadedCache = new Set<string>();

interface StableUserAvatarProps {
  className?: string;
  alt?: string;
}

// Reusable avatar component used everywhere to ensure consistent behavior
export function StableUserAvatar({ className, alt = "Foto do usuário" }: StableUserAvatarProps) {
  const { getUserAvatar, isAvatarImage } = useUserProfileContext();

  // Use the same logic as feed composer: getUserAvatar() + isAvatarImage()
  const currentUrl = isAvatarImage() ? getUserAvatar() : null;

  // Keep a stable URL snapshot for this component's lifecycle to avoid src toggling
  const stableUrlRef = useRef<string | null>(currentUrl);
  useEffect(() => {
    if (currentUrl && stableUrlRef.current !== currentUrl) {
      stableUrlRef.current = currentUrl;
    }
    if (!currentUrl && !stableUrlRef.current) {
      stableUrlRef.current = null;
    }
  }, [currentUrl]);

  const [loaded, setLoaded] = useState<boolean>(() => (currentUrl ? loadedCache.has(currentUrl) : false));

  // Preload image and cache its loaded state to prevent fallback flashing
  useEffect(() => {
    const url = stableUrlRef.current;
    if (!url) return;

    if (loadedCache.has(url)) {
      setLoaded(true);
      return;
    }

    const img = new Image();
    img.src = url;
    if (img.complete) {
      loadedCache.add(url);
      setLoaded(true);
    } else {
      img.onload = () => {
        loadedCache.add(url);
        setLoaded(true);
      };
      img.onerror = () => {
        setLoaded(false);
      };
    }

    return () => {
      img.onload = null;
      img.onerror = null;
    };
  }, [currentUrl]);

  // Feed uses getUserAvatar() also for fallback initials
  const fallbackText = useMemo(() => getUserAvatar(), [getUserAvatar]);

  return (
    <Avatar className={className}>
      {stableUrlRef.current ? (
        <AvatarImage
          src={stableUrlRef.current}
          alt={alt}
          className={`transition-opacity duration-300 ${loaded ? "opacity-100" : "opacity-0"}`}
          decoding="async"
          loading="eager"
          fetchPriority="high"
          referrerPolicy="no-referrer"
        />
      ) : null}
      <AvatarFallback className="bg-gradient-primary text-primary-foreground text-sm font-medium">
        {fallbackText}
      </AvatarFallback>
    </Avatar>
  );
}
