import * as React from "react";
import { cn } from "@/lib/utils";

export interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: "default" | "glass" | "forest" | "cream";
  hoverable?: boolean;
}

export function Card({
  className,
  variant = "default",
  hoverable = false,
  ...props
}: CardProps) {
  const variants: Record<NonNullable<CardProps["variant"]>, string> = {
    default: "bg-white border border-[#073F32]/8 shadow-[0_8px_30px_rgb(7,63,50,0.05)]",
    glass: "glass-surface shadow-[0_10px_36px_rgb(7,63,50,0.07)]",
    forest: "bg-[#073F32] text-white border border-white/10 shadow-[0_16px_40px_rgb(7,63,50,0.18)]",
    cream: "bg-[#F7F1E6] border border-[#073F32]/10",
  };

  return (
    <div
      className={cn(
        "rounded-3xl transition-all duration-300",
        variants[variant],
        hoverable && "hover:-translate-y-1 hover:shadow-[0_16px_40px_rgb(7,63,50,0.10)]",
        className
      )}
      {...props}
    />
  );
}
