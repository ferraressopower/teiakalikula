import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Play, Pause, Maximize2, Minimize2 } from 'lucide-react';
import { cn } from '@/lib/utils';

interface CustomVideoPlayerProps {
  url: string;
  onEnded?: () => void;
}

declare global {
  interface Window {
    YT?: any;
    onYouTubeIframeAPIReady?: () => void;
  }
}

let youtubeApiPromise: Promise<void> | null = null;

function loadYouTubeIframeAPI(): Promise<void> {
  if (youtubeApiPromise) return youtubeApiPromise;

  youtubeApiPromise = new Promise<void>((resolve) => {
    const resolveWhenReady = () => {
      // Handles cases where the global callback already fired earlier.
      const poll = window.setInterval(() => {
        if (window.YT?.Player) {
          window.clearInterval(poll);
          resolve();
        }
      }, 50);
    };

    if (window.YT?.Player) {
      resolve();
      return;
    }

    const src = 'https://www.youtube.com/iframe_api';
    const existing = document.querySelector<HTMLScriptElement>(`script[src="${src}"]`);

    if (!existing) {
      const script = document.createElement('script');
      script.src = src;
      document.body.appendChild(script);
    }

    const prev = window.onYouTubeIframeAPIReady;
    window.onYouTubeIframeAPIReady = () => {
      prev?.();
      resolveWhenReady();
    };

    resolveWhenReady();
  });

  return youtubeApiPromise;
}

function getYouTubeVideoId(url: string): string | null {
  const match = url.match(/(?:youtube\.com\/(?:watch\?v=|embed\/)|youtu\.be\/)([a-zA-Z0-9_-]{11})/);
  return match?.[1] ?? null;
}

function getVimeoEmbedUrl(url: string): string {
  const vimeoMatch = url.match(/(?:vimeo\.com\/|player\.vimeo\.com\/video\/)(\d+)/);
  if (vimeoMatch) {
    return `https://player.vimeo.com/video/${vimeoMatch[1]}?title=0&byline=0&portrait=0&controls=0`;
  }
  return url;
}

function formatTime(seconds: number): string {
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
}

export function CustomVideoPlayer({ url, onEnded }: CustomVideoPlayerProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const progressRef = useRef<HTMLDivElement>(null);
  const ytMountRef = useRef<HTMLDivElement>(null);
  const ytPlayerRef = useRef<any>(null);

  const [playing, setPlaying] = useState(false);
  const [played, setPlayed] = useState(0);
  const [duration, setDuration] = useState(0);
  const [showControls, setShowControls] = useState(true);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);

  const hideControlsTimeout = useRef<NodeJS.Timeout>();

  const youTubeVideoId = useMemo(() => getYouTubeVideoId(url), [url]);
  const isYouTube = !!youTubeVideoId;

  const handleMouseMove = useCallback(() => {
    setShowControls(true);
    if (hideControlsTimeout.current) {
      clearTimeout(hideControlsTimeout.current);
    }
    if (playing) {
      hideControlsTimeout.current = setTimeout(() => {
        setShowControls(false);
      }, 3000);
    }
  }, [playing]);

  // Create/destroy a real YouTube player so we can read currentTime/duration reliably.
  useEffect(() => {
    if (!isYouTube || !youTubeVideoId) return;

    let cancelled = false;
    let intervalId: number | null = null;

    // Reset UI when changing videos
    setPlaying(false);
    setPlayed(0);
    setDuration(0);
    setCurrentTime(0);

    loadYouTubeIframeAPI().then(() => {
      if (cancelled) return;
      if (!ytMountRef.current) return;

      // Cleanup any previous instance
      if (ytPlayerRef.current?.destroy) {
        ytPlayerRef.current.destroy();
        ytPlayerRef.current = null;
      }
      ytMountRef.current.innerHTML = '';

      const player = new window.YT.Player(ytMountRef.current, {
        videoId: youTubeVideoId,
        playerVars: {
          autoplay: 0,
          controls: 0,
          modestbranding: 1,
          rel: 0,
          iv_load_policy: 3,
          disablekb: 1,
          playsinline: 1,
          showinfo: 0,
        },
        events: {
          onReady: (e: any) => {
            const d = e?.target?.getDuration?.() ?? 0;
            setDuration(d);
            // Force HD quality
            try { e?.target?.setPlaybackQuality?.('hd1080'); } catch (_) {}
          },
          onStateChange: (e: any) => {
            const ps = window.YT?.PlayerState;
            if (!ps) return;

            if (e.data === ps.PLAYING) setPlaying(true);
            if (e.data === ps.PAUSED) setPlaying(false);
            if (e.data === ps.ENDED) {
              setPlaying(false);
              onEnded?.();
            }
          },
        },
      });

      ytPlayerRef.current = player;

      intervalId = window.setInterval(() => {
        const p = ytPlayerRef.current;
        if (!p?.getCurrentTime) return;

        const t = p.getCurrentTime() ?? 0;
        const d = p.getDuration?.() ?? 0;

        setCurrentTime(t);
        setDuration(d);
        setPlayed(d ? t / d : 0);
      }, 500);
    });

    return () => {
      cancelled = true;
      if (intervalId) window.clearInterval(intervalId);
      if (ytPlayerRef.current?.destroy) {
        ytPlayerRef.current.destroy();
        ytPlayerRef.current = null;
      }
    };
  }, [isYouTube, youTubeVideoId, onEnded]);

  const togglePlay = () => {
    if (isYouTube) {
      const p = ytPlayerRef.current;
      if (!p) return;
      playing ? p.pauseVideo?.() : p.playVideo?.();
      return;
    }

    // Non-YouTube providers are embedded in an iframe and can't be controlled here.
  };

  const handleSeekClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!progressRef.current || !duration) return;

    const rect = progressRef.current.getBoundingClientRect();
    const percent = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
    const seekTime = percent * duration;

    if (isYouTube) {
      ytPlayerRef.current?.seekTo?.(seekTime, true);
    }

    setPlayed(percent);
    setCurrentTime(seekTime);
  };

  const toggleFullscreen = async () => {
    if (!containerRef.current) return;
    if (!document.fullscreenElement) {
      await containerRef.current.requestFullscreen();
      setIsFullscreen(true);
    } else {
      await document.exitFullscreen();
      setIsFullscreen(false);
    }
  };

  const vimeoUrl = useMemo(() => getVimeoEmbedUrl(url), [url]);

  return (
    <div
      ref={containerRef}
      className="relative w-full aspect-video bg-black group"
      onMouseMove={handleMouseMove}
      onMouseLeave={() => playing && setShowControls(false)}
    >
      {/* Video */}
      {isYouTube ? (
        <div className="relative w-full h-full">
          <div ref={ytMountRef} className="w-full h-full [&_iframe]:w-full [&_iframe]:h-full" />
          {/* Cover top overlay (channel logo + title) */}
          <div className="absolute top-0 left-0 right-0 h-[60px] bg-black pointer-events-none z-[1]" />
          {/* Cover bottom-right YouTube watermark */}
          <div className="absolute bottom-0 right-0 w-[120px] h-[40px] bg-black pointer-events-none z-[1]" />
        </div>
      ) : (
        <iframe
          src={vimeoUrl}
          className="w-full h-full"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
          allowFullScreen
        />
      )}

      {/* Big Play Button Overlay (only works for YouTube) */}
      {isYouTube && !playing && (
        <div
          className="absolute inset-0 flex items-center justify-center cursor-pointer bg-black/40 transition-opacity z-10"
          onClick={togglePlay}
        >
          <div className="w-20 h-20 rounded-full bg-gradient-to-r from-primary to-accent flex items-center justify-center shadow-lg transform hover:scale-110 transition-transform">
            <Play className="h-10 w-10 text-white ml-1" fill="white" />
          </div>
        </div>
      )}

      {/* Controls Bar */}
      <div
        className={cn(
          "absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/90 via-black/60 to-transparent p-4 transition-opacity duration-300 z-20",
          showControls || !playing ? "opacity-100" : "opacity-0 pointer-events-none"
        )}
      >
        {/* Progress Bar */}
        <div
          ref={progressRef}
          className="w-full h-2 bg-white/20 rounded-full cursor-pointer mb-3 group/progress"
          onClick={handleSeekClick}
        >
          <div
            className="h-full bg-gradient-to-r from-primary to-accent rounded-full relative transition-all"
            style={{ width: `${played * 100}%` }}
          >
            <div className="absolute right-0 top-1/2 -translate-y-1/2 w-4 h-4 bg-white rounded-full shadow-md opacity-0 group-hover/progress:opacity-100 transition-opacity transform translate-x-1/2" />
          </div>
        </div>

        {/* Controls Row */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button
              onClick={togglePlay}
              className="w-10 h-10 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center transition-colors"
            >
              {playing ? (
                <Pause className="h-5 w-5 text-white" />
              ) : (
                <Play className="h-5 w-5 text-white ml-0.5" />
              )}
            </button>

            <span className="text-white text-sm font-medium">
              {formatTime(currentTime)} / {formatTime(duration)}
            </span>
          </div>

          <button
            onClick={toggleFullscreen}
            className="w-10 h-10 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center transition-colors"
          >
            {isFullscreen ? (
              <Minimize2 className="h-5 w-5 text-white" />
            ) : (
              <Maximize2 className="h-5 w-5 text-white" />
            )}
          </button>
        </div>
      </div>

      {/* Click overlay to pause/play (YouTube only) */}
      {isYouTube && playing && (
        <div
          className="absolute inset-0 z-10"
          style={{ bottom: '80px' }}
          onClick={togglePlay}
        />
      )}
    </div>
  );
}
