import React, { useEffect, useMemo, useRef, useState } from "react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { useUserProfileContext } from "@/contexts/UserProfileContext";

// Cache to remember which image URLs have finished loading to avoid re-flashing
const loadedCache = new Set<string>();

interface StableUserAvatarProps {
  className?: string;
  alt?: string;
}

export function StableUserAvatar({ className, alt = "Foto do usuário" }: StableUserAvatarProps) {
  const { userProfile, getDisplayName } = useUserProfileContext();

  // Take a stable snapshot of the current avatar URL while the component is mounted
  const currentUrl = userProfile?.avatar_url || null;
  const stableUrlRef = useRef<string | null>(null);

  // Only update the stable URL if the actual URL value changes
  useEffect(() => {
    if (currentUrl && stableUrlRef.current !== currentUrl) {
      stableUrlRef.current = currentUrl;
    }
    // If the avatar is removed, keep last good image for this session to avoid flicker
    if (!currentUrl && !stableUrlRef.current) {
      stableUrlRef.current = null;
    }
  }, [currentUrl]);

  const [loaded, setLoaded] = useState<boolean>(() => (currentUrl ? loadedCache.has(currentUrl) : false));

  // Preload and remember loaded state per-URL to prevent fallback flashing on re-renders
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

  const fallbackText = useMemo(() => getDisplayName().slice(0, 2).toUpperCase(), [getDisplayName]);

  return (
    <Avatar className={className}>
      {stableUrlRef.current ? (
        <AvatarImage
          src={stableUrlRef.current}
          alt={alt}
          className={`transition-opacity duration-300 ${loaded ? "opacity-100" : "opacity-0"}`}
          decoding="async"
          loading="eager"
          referrerPolicy="no-referrer"
        />
      ) : null}
      <AvatarFallback className="bg-gradient-primary text-primary-foreground text-sm font-medium">
        {fallbackText}
      </AvatarFallback>
    </Avatar>
  );
}
