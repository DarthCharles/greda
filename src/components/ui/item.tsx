// Adapted from shadcn/ui (New York). See upstream/shadcn-ui for source and MIT license.
import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";

import { cn } from "../../lib/utils";
import { Separator, type SeparatorProps } from "./separator";

const ItemGroupContext = React.createContext<{
  headingId: string;
  setHasHeader: (hasHeader: boolean) => void;
} | null>(null);

export type ItemGroupProps = React.HTMLAttributes<HTMLDivElement>;

const ItemGroup = React.forwardRef<HTMLDivElement, ItemGroupProps>(
  ({ className, children, "aria-label": label, "aria-labelledby": labelledBy, ...props }, ref) => {
    const headingId = React.useId();
    const [hasHeader, setHasHeader] = React.useState(false);
    const context = React.useMemo(() => ({ headingId, setHasHeader }), [headingId]);

    return (
      <div
        ref={ref}
        role="group"
        aria-label={label}
        aria-labelledby={labelledBy ?? (label == null && hasHeader ? headingId : undefined)}
        data-slot="item-group"
        className={cn("comal-ui group/item-group flex flex-col", className)}
        {...props}
      >
        <ItemGroupContext.Provider value={context}>
          {children}
        </ItemGroupContext.Provider>
      </div>
    );
  }
);
ItemGroup.displayName = "ItemGroup";

export interface ItemGroupHeaderProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "title"> {
  title: React.ReactNode;
  count?: number;
  level?: 2 | 3 | 4 | 5 | 6;
  /** Keep the header at the top of the scroll area while its group is in view. */
  sticky?: boolean;
}

const ItemGroupHeader = React.forwardRef<HTMLDivElement, ItemGroupHeaderProps>(
  ({ title, count, level = 3, sticky = false, className, ...props }, ref) => {
    const context = React.useContext(ItemGroupContext);
    const standaloneId = React.useId();
    const Heading = `h${level}` as const;

    React.useEffect(() => {
      if (!context) return;
      context.setHasHeader(true);
      return () => context.setHasHeader(false);
    }, [context]);

    return (
      <div
        ref={ref}
        data-slot="item-group-header"
        className={cn(
          "comal-ui flex items-baseline justify-between gap-sm bg-muted px-md py-2xs",
          sticky && "sticky top-0 z-1",
          className
        )}
        {...props}
      >
        <Heading id={context?.headingId ?? standaloneId} className="comal-ui text-label">
          {title}
        </Heading>
        {count !== undefined && <span className="text-caption text-muted">{count}</span>}
      </div>
    );
  }
);
ItemGroupHeader.displayName = "ItemGroupHeader";

export type ItemSeparatorProps = SeparatorProps;

const ItemSeparator = React.forwardRef<
  React.ElementRef<typeof Separator>,
  ItemSeparatorProps
>(({ className, ...props }, ref) => (
  <Separator
    ref={ref}
    data-slot="item-separator"
    orientation="horizontal"
    className={cn("my-0 bg-border/30", className)}
    {...props}
  />
));
ItemSeparator.displayName = "ItemSeparator";

const itemVariants = cva(
  "comal-ui group/item flex flex-wrap items-center rounded-md border border-transparent text-body no-underline [&:is(a,button)]:min-h-2xl [&:is(a,button)]:transition-colors [&:is(a,button)]:hover:bg-accent [&:is(a,button)]:hover:text-accent-foreground focus-visible:outline-hidden focus-visible:ring-1 focus-visible:ring-ring focus-visible:ring-inset",
  {
    variants: {
      variant: {
        default: "bg-transparent",
        outline: "border-primary",
        muted: "bg-muted",
      },
      size: {
        default: "gap-md p-md",
        sm: "gap-sm px-md py-sm",
      },
      inset: {
        default: "",
        flush: "-mx-px px-0",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
      inset: "default",
    },
  }
);

export interface ItemProps
  extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof itemVariants> {
  asChild?: boolean;
}

const Item = React.forwardRef<HTMLDivElement, ItemProps>(
  ({ className, variant = "default", size = "default", inset = "default", asChild = false, ...props }, ref) => {
    const Comp = asChild ? Slot : "div";

    return (
      <Comp
        ref={ref}
        data-slot="item"
        data-variant={variant}
        data-size={size}
        className={cn(itemVariants({ variant, size, inset }), className)}
        {...props}
      />
    );
  }
);
Item.displayName = "Item";

const itemMediaVariants = cva(
  "comal-ui flex shrink-0 items-center justify-center gap-xs group-has-[[data-slot=item-description]]/item:translate-y-3xs group-has-[[data-slot=item-description]]/item:self-start [&_svg]:pointer-events-none",
  {
    variants: {
      variant: {
        default: "bg-transparent",
        icon: "size-xl rounded-sm border bg-muted [&_svg:not([class*='size-'])]:size-md",
        image: "size-2xl overflow-hidden rounded-sm [&_img]:size-full [&_img]:object-cover",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
);

export interface ItemMediaProps
  extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof itemMediaVariants> {}

const ItemMedia = React.forwardRef<HTMLDivElement, ItemMediaProps>(
  ({ className, variant = "default", ...props }, ref) => (
    <div
      ref={ref}
      data-slot="item-media"
      data-variant={variant}
      className={cn(itemMediaVariants({ variant }), className)}
      {...props}
    />
  )
);
ItemMedia.displayName = "ItemMedia";

export type ItemContentProps = React.HTMLAttributes<HTMLDivElement>;

const ItemContent = React.forwardRef<HTMLDivElement, ItemContentProps>(
  ({ className, ...props }, ref) => (
    <div
      ref={ref}
      data-slot="item-content"
      className={cn("comal-ui flex min-w-0 flex-1 flex-col gap-2xs [&+[data-slot=item-content]]:flex-none", className)}
      {...props}
    />
  )
);
ItemContent.displayName = "ItemContent";

export type ItemTitleProps = React.HTMLAttributes<HTMLDivElement>;

const ItemTitle = React.forwardRef<HTMLDivElement, ItemTitleProps>(
  ({ className, ...props }, ref) => (
    <div
      ref={ref}
      data-slot="item-title"
      className={cn("comal-ui flex min-w-0 items-center gap-xs break-words text-body", className)}
      {...props}
    />
  )
);
ItemTitle.displayName = "ItemTitle";

export type ItemDescriptionProps = React.HTMLAttributes<HTMLParagraphElement>;

const ItemDescription = React.forwardRef<HTMLParagraphElement, ItemDescriptionProps>(
  ({ className, ...props }, ref) => (
    <p
      ref={ref}
      data-slot="item-description"
      className={cn(
        "comal-ui line-clamp-2 text-balance text-caption text-muted",
        "[&>a:hover]:text-primary [&>a]:underline [&>a]:underline-offset-4",
        className
      )}
      {...props}
    />
  )
);
ItemDescription.displayName = "ItemDescription";

export type ItemActionsProps = React.HTMLAttributes<HTMLDivElement>;

const ItemActions = React.forwardRef<HTMLDivElement, ItemActionsProps>(
  ({ className, ...props }, ref) => (
    <div
      ref={ref}
      data-slot="item-actions"
      className={cn("comal-ui flex shrink-0 items-center gap-xs", className)}
      {...props}
    />
  )
);
ItemActions.displayName = "ItemActions";

export type ItemHeaderProps = React.HTMLAttributes<HTMLDivElement>;

const ItemHeader = React.forwardRef<HTMLDivElement, ItemHeaderProps>(
  ({ className, ...props }, ref) => (
    <div
      ref={ref}
      data-slot="item-header"
      className={cn("comal-ui flex basis-full items-center justify-between gap-xs", className)}
      {...props}
    />
  )
);
ItemHeader.displayName = "ItemHeader";

export type ItemFooterProps = React.HTMLAttributes<HTMLDivElement>;

const ItemFooter = React.forwardRef<HTMLDivElement, ItemFooterProps>(
  ({ className, ...props }, ref) => (
    <div
      ref={ref}
      data-slot="item-footer"
      className={cn("comal-ui flex basis-full items-center justify-between gap-xs", className)}
      {...props}
    />
  )
);
ItemFooter.displayName = "ItemFooter";

export {
  Item,
  ItemActions,
  ItemContent,
  ItemDescription,
  ItemFooter,
  ItemGroup,
  ItemGroupHeader,
  ItemHeader,
  ItemMedia,
  ItemSeparator,
  ItemTitle,
  itemVariants,
};
