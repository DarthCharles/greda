// Adapted from shadcn/ui (New York). See upstream/shadcn-ui for source and MIT license.
import * as React from "react";

import { cn } from "../../lib/utils";

export interface InputProps extends React.ComponentProps<"input"> {
  textAlign?: "start" | "center" | "end";
  numeric?: boolean;
}

const textAlignClasses = {
  start: "text-start",
  center: "text-center",
  end: "text-end",
};

const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ className, type, textAlign, numeric, ...props }, ref) => {
    return (
      <input
        type={type}
        className={cn(
          "comal-ui",
          "flex h-xl w-full rounded-md border border-primary surface-raised px-sm py-2xs text-base ring-offset-background transition-colors file:border-0 file:bg-transparent file:text-sm file:font-medium file:text-primary placeholder:text-muted focus-visible:outline-hidden focus-visible:ring-1 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-disabled aria-[invalid=true]:border-destructive md:text-sm pointer-coarse:text-[length:max(16px,var(--font-size-md))]",
          textAlign && textAlignClasses[textAlign],
          numeric && "tabular-nums",
          className
        )}
        ref={ref}
        {...props}
      />
    );
  }
);
Input.displayName = "Input";

export { Input };
