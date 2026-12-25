import * as React from "react";
import { cn } from "@/lib/utils";

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "coral" | "cream" | "outline" | "ghost";
  size?: "sm" | "md" | "lg";
  pill?: boolean;
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      className,
      variant = "primary",
      size = "md",
      pill = true,
      type = "button",
      ...props
    },
    ref
  ) => {
    const variants: Record<NonNullable<ButtonProps["variant"]>, string> = {
      primary:
        "bg-[#073F32] text-white hover:bg-[#0D5948] shadow-sm shadow-[#073F32]/20",
      coral:
        "bg-[#FF7058] text-white hover:bg-[#F25C43] shadow-md shadow-[#FF7058]/25",
      cream:
        "bg-white text-[#073F32] border border-[#073F32]/12 hover:bg-[#F7F1E6] shadow-sm",
      outline:
        "bg-transparent text-[#073F32] border border-[#073F32]/25 hover:border-[#073F32] hover:bg-[#073F32]/5",
      ghost: "bg-transparent text-[#172A24] hover:bg-[#073F32]/8",
    };

    const sizes: Record<NonNullable<ButtonProps["size"]>, string> = {
      sm: "h-9 px-4 text-xs font-semibold gap-1.5",
      md: "h-11 px-6 text-sm font-semibold gap-2",
      lg: "h-13 px-7 text-base font-semibold gap-2.5",
    };

    return (
      <button
        ref={ref}
        type={type}
        className={cn(
          "inline-flex items-center justify-center whitespace-nowrap transition-all duration-200 cursor-pointer",
          "active:scale-[0.98] disabled:opacity-50 disabled:pointer-events-none",
          "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF7058] focus-visible:ring-offset-2 focus-visible:ring-offset-[#F7F1E6]",
          pill ? "rounded-full" : "rounded-2xl",
          variants[variant],
          sizes[size],
          className
        )}
        {...props}
      />
    );
  }
);

Button.displayName = "Button";
