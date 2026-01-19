import React from "react";
import { cn } from "@/lib/utils";

interface FlippingCardProps {
  className?: string;
  height?: number | string;
  width?: number | string;
  frontContent?: React.ReactNode;
  backContent?: React.ReactNode;
  onClick?: () => void;
}

export function FlippingCard({
  className,
  frontContent,
  backContent,
  height = 320,
  width = "100%",
  onClick,
}: FlippingCardProps) {
  return (
    <div
      className={cn("group [perspective:1000px]", className)}
      style={{ height, width }}
      onClick={onClick}
    >
      <div className="relative h-full w-full transition-all duration-500 [transform-style:preserve-3d] group-hover:[transform:rotateY(180deg)]">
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
