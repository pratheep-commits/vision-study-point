import * as React from "react";
import { cn } from "@/lib/utils";

interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  tone?: "forest" | "coral" | "gold" | "cream" | "white";
}

export function Badge({
  className,
  tone = "forest",
  ...props
}: BadgeProps) {
  const tones: Record<NonNullable<BadgeProps["tone"]>, string> = {
    forest: "bg-[#073F32]/10 text-[#073F32]",
    coral: "bg-[#FF7058]/12 text-[#D94F38]",
    gold: "bg-[#E8B75B]/20 text-[#8A5D0A]",
    cream: "bg-[#F7F1E6] text-[#172A24] border border-[#073F32]/10",
    white: "bg-white/15 text-white border border-white/20",
  };

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full px-3.5 py-1 text-xs font-semibold tracking-wide",
        tones[tone],
        className
      )}
      {...props}
    />
  );
}
