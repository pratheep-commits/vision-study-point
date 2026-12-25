import { useState } from "react";
import { ImageOff } from "lucide-react";
import type { ImageConfigItem } from "@/config/images";
import { cn } from "@/lib/utils";

interface SmartImageProps {
  image: ImageConfigItem;
  className?: string;
  showPlaceholderBadge?: boolean;
}

/**
 * Renders configured imagery with a graceful branded fallback if offline or blocked.
 */
export function SmartImage({
  image,
  className,
  showPlaceholderBadge = false,
}: SmartImageProps) {
  const [hasError, setHasError] = useState(false);

  if (hasError) {
    return (
      <div
        className={cn(
          "flex flex-col items-center justify-center bg-gradient-to-br from-[#073F32] to-[#0D5948] text-[#F7F1E6] p-6 text-center",
          className
        )}
        role="img"
        aria-label={image.alt}
      >
        <ImageOff className="h-8 w-8 mb-2 text-[#E8B75B]" />
        <p className="text-xs font-medium opacity-85 max-w-[220px]">{image.alt}</p>
      </div>
    );
  }

  return (
    <div className={cn("relative overflow-hidden", className)}>
      <img
        src={image.url}
        alt={image.alt}
        loading="lazy"
        onError={() => setHasError(true)}
        className="h-full w-full object-cover"
      />
      {showPlaceholderBadge && image.isPlaceholder && (
        <span
          title={image.replaceNote}
          className="absolute bottom-3 left-3 rounded-full bg-[#073F32]/80 px-3 py-1 text-[11px] font-medium text-[#F7F1E6] backdrop-blur-md border border-white/15"
        >
          Representative Campus Visual
        </span>
      )}
    </div>
  );
}
