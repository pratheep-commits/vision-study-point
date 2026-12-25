import { cn } from "@/lib/utils";

interface BrandLogoProps {
  variant?: "dark" | "light";
  showTagline?: boolean;
  size?: "sm" | "md" | "lg";
  className?: string;
}

/**
 * Vision Study Point emblem + wordmark.
 * Matches the open-book + rising star/flame motif in Forest Green, Coral, and Gold.
 */
export function BrandLogo({
  variant = "dark",
  showTagline = false,
  size = "md",
  className,
}: BrandLogoProps) {
  const iconSize = size === "sm" ? 34 : size === "lg" ? 46 : 40;
  const titleSize =
    size === "sm" ? "text-base" : size === "lg" ? "text-2xl" : "text-lg";

  return (
    <div className={cn("inline-flex items-center gap-3 select-none", className)}>
      <svg
        width={iconSize}
        height={iconSize}
        viewBox="0 0 48 48"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="shrink-0"
      >
        {/* Warm circular/shield backing */}
        <rect
          x="2"
          y="2"
          width="44"
          height="44"
          rx="14"
          fill={variant === "light" ? "rgba(255,255,255,0.12)" : "#FFFFFF"}
          stroke={variant === "light" ? "rgba(255,255,255,0.18)" : "#EDE3D2"}
          strokeWidth="1.5"
        />
        {/* Rising Vision Flame / Sun */}
        <path
          d="M24 9C24 9 29.5 14.2 29.5 18.5C29.5 21.5 27 24 24 24C21 24 18.5 21.5 18.5 18.5C18.5 14.2 24 9 24 9Z"
          fill="#FF7058"
        />
        <circle cx="24" cy="18.2" r="2.2" fill="#E8B75B" />
        {/* Open Book Left Page */}
        <path
          d="M11 21.5C15.5 21.5 20.2 23 23.5 26.2V37C20.2 34.4 15.6 33.2 11 33.2V21.5Z"
          fill={variant === "light" ? "#F7F1E6" : "#073F32"}
        />
        {/* Open Book Right Page */}
        <path
          d="M37 21.5C32.5 21.5 27.8 23 24.5 26.2V37C27.8 34.4 32.4 33.2 37 33.2V21.5Z"
          fill={variant === "light" ? "#E8B75B" : "#0D5948"}
        />
      </svg>

      <div className="flex flex-col leading-tight">
        <span
          className={cn(
            "font-extrabold tracking-tight",
            titleSize,
            variant === "light" ? "text-white" : "text-[#073F32]"
          )}
        >
          Vision{" "}
          <span className={variant === "light" ? "text-[#FF7058]" : "text-[#FF7058]"}>
            Study Point
          </span>
        </span>
        {showTagline && (
          <span
            className={cn(
              "text-xs font-medium tracking-wide mt-0.5",
              variant === "light" ? "text-[#F7F1E6]/80" : "text-[#4B5E58]"
            )}
          >
            Learn Today. Lead Tomorrow.
          </span>
        )}
      </div>
    </div>
  );
}
