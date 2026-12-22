// Adapted from shadcn/ui (New York). See upstream/shadcn-ui for source and MIT license.
import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";

import { cn } from "../../lib/utils";

const buttonHeights = {
  sm: "h-7",
  default: "h-xl",
  lg: "h-2xl",
};

const buttonVariants = cva(
  "comal-touch-target comal-ui inline-flex items-center justify-center gap-xs whitespace-nowrap rounded-md border text-sm font-medium no-underline ring-offset-background [&:not([aria-pressed])]:transition-all active:[&:not([aria-haspopup]):not([aria-pressed])]:translate-y-px motion-reduce:active:[&:not([aria-haspopup]):not([aria-pressed])]:translate-none focus-visible:outline-hidden focus-visible:ring-1 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-disabled [&_svg]:pointer-events-none [&_svg]:size-md [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        default:
          "border-transparent bg-primary text-primary-foreground hover:bg-primary-hover",
        destructive:
          "border-transparent bg-destructive text-destructive-foreground hover:bg-destructive/90",
        outline:
          "border-primary surface-primary hover:bg-accent hover:text-accent-foreground",
        secondary:
          "border-primary bg-secondary text-secondary-foreground hover:border-action hover:bg-accent",
        ghost: "border-transparent hover:bg-accent hover:text-accent-foreground",
        link: "border-transparent text-action underline-offset-4 hover:underline",
      },
      size: {
        default: [buttonHeights.default, "px-md py-xs"],
        sm: [buttonHeights.sm, "px-sm text-xs"],
        lg: [buttonHeights.lg, "rounded-md px-xl"],
        "icon-sm": [buttonHeights.sm, "w-7"],
        icon: [buttonHeights.default, "w-xl"],
        "icon-lg": [buttonHeights.lg, "w-2xl"],
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  loading?: boolean;
  asChild?: boolean;
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      className,
      variant,
      size,
      asChild = false,
      loading = false,
      disabled,
      type,
      ...props
    },
    ref
  ) => {
    const Comp = asChild ? Slot : "button";
    return (
      <Comp
        className={cn(buttonVariants({ variant, size, className }))}
        ref={ref}
        type={asChild ? undefined : type ?? "button"}
        disabled={asChild ? undefined : disabled || loading}
        aria-busy={loading || undefined}
        {...props}
      />
    );
  }
);
Button.displayName = "Button";

export { Button, buttonVariants };
