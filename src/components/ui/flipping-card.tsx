import React, { useEffect, useRef } from "react";
import { cn } from "@/lib/utils";

interface FlippingCardProps {
  className?: string;
  height?: number | string;
  width?: number | string;
  frontContent?: React.ReactNode;
  backContent?: React.ReactNode;
  onClick?: () => void;
  animatedBorder?: boolean;
}

export function FlippingCard({
  className,
  frontContent,
  backContent,
  height = 320,
  width = "100%",
  onClick,
  animatedBorder = true,
}: FlippingCardProps) {
  const topRef = useRef<HTMLDivElement>(null);
  const rightRef = useRef<HTMLDivElement>(null);
  const bottomRef = useRef<HTMLDivElement>(null);
  const leftRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!animatedBorder) return;

    const animateBorder = () => {
      const now = Date.now() / 1000;
      const speed = 0.5;

      const topX = Math.sin(now * speed) * 100;
      const rightY = Math.cos(now * speed) * 100;
      const bottomX = Math.sin(now * speed + Math.PI) * 100;
      const leftY = Math.cos(now * speed + Math.PI) * 100;

      if (topRef.current) topRef.current.style.transform = `translateX(${topX}%)`;
      if (rightRef.current) rightRef.current.style.transform = `translateY(${rightY}%)`;
      if (bottomRef.current) bottomRef.current.style.transform = `translateX(${bottomX}%)`;
      if (leftRef.current) leftRef.current.style.transform = `translateY(${leftY}%)`;

      requestAnimationFrame(animateBorder);
    };

    const animationId = requestAnimationFrame(animateBorder);
    return () => cancelAnimationFrame(animationId);
  }, [animatedBorder]);

  return (
    <div
      className={cn("group [perspective:1000px]", className)}
      style={{ height, width }}
      onClick={onClick}
    >
      <div className="relative h-full w-full transition-all duration-500 [transform-style:preserve-3d] group-hover:[transform:rotateY(180deg)]">
        {/* Animated Border Elements */}
        {animatedBorder && (
          <>
            {/* Top border */}
            <div className="absolute top-0 left-0 w-full h-0.5 overflow-hidden rounded-t-lg z-10">
              <div
                ref={topRef}
                className="absolute top-0 left-0 w-full h-full bg-gradient-to-r from-transparent via-primary/60 to-transparent"
              />
            </div>

            {/* Right border */}
            <div className="absolute top-0 right-0 w-0.5 h-full overflow-hidden rounded-r-lg z-10">
              <div
                ref={rightRef}
                className="absolute top-0 left-0 w-full h-full bg-gradient-to-b from-transparent via-accent/60 to-transparent"
              />
            </div>

            {/* Bottom border */}
            <div className="absolute bottom-0 left-0 w-full h-0.5 overflow-hidden rounded-b-lg z-10">
              <div
                ref={bottomRef}
                className="absolute top-0 left-0 w-full h-full bg-gradient-to-r from-transparent via-primary/60 to-transparent"
              />
            </div>

            {/* Left border */}
            <div className="absolute top-0 left-0 w-0.5 h-full overflow-hidden rounded-l-lg z-10">
              <div
                ref={leftRef}
                className="absolute top-0 left-0 w-full h-full bg-gradient-to-b from-transparent via-accent/60 to-transparent"
              />
            </div>

            {/* Decorative pulsing dots */}
            <div className="absolute top-2 right-2 w-2 h-2 rounded-full bg-primary/80 animate-pulse z-10" />
            <div className="absolute bottom-2 left-2 w-2 h-2 rounded-full bg-accent/80 animate-pulse z-10" />
          </>
        )}

        {/* Front Face */}
        <div className="absolute inset-0 h-full w-full [backface-visibility:hidden]">
          <div className="h-full w-full overflow-hidden rounded-lg border border-border bg-card shadow-sm">
            {frontContent}
          </div>
        </div>

        {/* Back Face */}
        <div className="absolute inset-0 h-full w-full [backface-visibility:hidden] [transform:rotateY(180deg)]">
          <div className="h-full w-full overflow-hidden rounded-lg border border-primary/50 bg-card shadow-lg">
            {backContent}
          </div>
        </div>
      </div>
    </div>
  );
}
