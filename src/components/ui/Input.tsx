import * as React from "react";
import { cn } from "@/lib/utils";

export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  leftIcon?: React.ReactNode;
  rightSlot?: React.ReactNode;
  error?: string;
}

export const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ className, label, leftIcon, rightSlot, error, id, ...props }, ref) => {
    const generatedId = React.useId();
    const inputId = id ?? generatedId;

    return (
      <div className="w-full space-y-1.5">
        {label && (
          <label
            htmlFor={inputId}
            className="block text-xs font-semibold uppercase tracking-wider text-[#4B5E58]"
          >
            {label}
          </label>
        )}
        <div className="relative flex items-center">
          {leftIcon && (
            <span className="pointer-events-none absolute left-4 text-[#4B5E58]">
              {leftIcon}
            </span>
          )}
          <input
            ref={ref}
            id={inputId}
            className={cn(
              "h-12 w-full rounded-2xl bg-white border border-[#073F32]/14 text-sm text-[#172A24] placeholder:text-[#4B5E58]/60",
              "transition-all duration-200 focus:outline-none focus:border-[#073F32] focus:ring-4 focus:ring-[#073F32]/10",
              leftIcon ? "pl-11" : "pl-4",
              rightSlot ? "pr-11" : "pr-4",
              error && "border-[#FF7058] focus:border-[#FF7058] focus:ring-[#FF7058]/15",
              className
            )}
            {...props}
          />
          {rightSlot && (
            <div className="absolute right-3 flex items-center">{rightSlot}</div>
          )}
        </div>
        {error && <p className="text-xs font-medium text-[#FF7058]">{error}</p>}
      </div>
    );
  }
);

Input.displayName = "Input";
