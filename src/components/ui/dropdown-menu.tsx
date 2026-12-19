// Adapted from shadcn/ui (New York). See upstream/shadcn-ui for source and MIT license.
"use client";

import * as React from "react";
import * as DropdownMenuPrimitive from "@radix-ui/react-dropdown-menu";
import { Slottable } from "@radix-ui/react-slot";
import { cva } from "class-variance-authority";
import { Check, ChevronRight, Circle } from "lucide-react";

import { cn } from "../../lib/utils";
import { useOverlayContainer } from "./internal/overlay-container";

export type DropdownMenuProps = React.ComponentPropsWithoutRef<typeof DropdownMenuPrimitive.Root>;
export type DropdownMenuPortalProps = React.ComponentPropsWithoutRef<typeof DropdownMenuPrimitive.Portal>;
export type DropdownMenuSubProps = React.ComponentPropsWithoutRef<typeof DropdownMenuPrimitive.Sub>;

const DropdownMenu = DropdownMenuPrimitive.Root;
const DropdownMenuPortal = DropdownMenuPrimitive.Portal;
const DropdownMenuSub = DropdownMenuPrimitive.Sub;

export type DropdownMenuTriggerProps = React.ComponentPropsWithoutRef<typeof DropdownMenuPrimitive.Trigger>;

const DropdownMenuTrigger = React.forwardRef<
  React.ElementRef<typeof DropdownMenuPrimitive.Trigger>,
  DropdownMenuTriggerProps
>(({ className, ...props }, ref) => (
  <DropdownMenuPrimitive.Trigger ref={ref} className={cn("comal-ui", className)} {...props} />
));
DropdownMenuTrigger.displayName = DropdownMenuPrimitive.Trigger.displayName;

const contentClasses =
  "comal-ui relative z-popover max-h-[var(--radix-dropdown-menu-content-available-height)] min-w-[128px] overflow-y-auto overflow-x-hidden rounded-md border surface-raised p-2xs text-primary shadow-md data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95 data-[side=bottom]:slide-in-from-top-xs data-[side=left]:slide-in-from-right-xs data-[side=right]:slide-in-from-left-xs data-[side=top]:slide-in-from-bottom-xs origin-[var(--radix-dropdown-menu-content-transform-origin)]";

export type DropdownMenuContentProps =
  React.ComponentPropsWithoutRef<typeof DropdownMenuPrimitive.Content> & {
    container?: HTMLElement | null;
  };

const DropdownMenuContent = React.forwardRef<
  React.ElementRef<typeof DropdownMenuPrimitive.Content>,
  DropdownMenuContentProps
>(({ className, container, collisionPadding = 8, sideOffset = 4, forceMount, ...props }, ref) => {
  const portalContainer = useOverlayContainer(container);
  if (portalContainer === null) return null;
  return (
    <DropdownMenuPrimitive.Portal container={portalContainer} forceMount={forceMount}>
      <DropdownMenuPrimitive.Content
        ref={ref}
        className={cn(contentClasses, className)}
        collisionPadding={collisionPadding}
        sideOffset={sideOffset}
        forceMount={forceMount}
        {...props}
      />
    </DropdownMenuPrimitive.Portal>
  );
});
DropdownMenuContent.displayName = DropdownMenuPrimitive.Content.displayName;

export type DropdownMenuSubContentProps =
  React.ComponentPropsWithoutRef<typeof DropdownMenuPrimitive.SubContent> & {
    container?: HTMLElement | null;
  };

const DropdownMenuSubContent = React.forwardRef<
  React.ElementRef<typeof DropdownMenuPrimitive.SubContent>,
  DropdownMenuSubContentProps
>(({ className, container, collisionPadding = 8, forceMount, ...props }, ref) => {
  const portalContainer = useOverlayContainer(container);
  if (portalContainer === null) return null;
  return (
    <DropdownMenuPrimitive.Portal container={portalContainer} forceMount={forceMount}>
      <DropdownMenuPrimitive.SubContent
        ref={ref}
        className={cn(contentClasses, className)}
        collisionPadding={collisionPadding}
        forceMount={forceMount}
        {...props}
      />
    </DropdownMenuPrimitive.Portal>
  );
});
DropdownMenuSubContent.displayName = DropdownMenuPrimitive.SubContent.displayName;

const itemClasses =
  "comal-ui relative flex min-h-xl w-full cursor-default select-none items-center gap-xs rounded-sm px-xs py-xs text-body outline-hidden focus:bg-accent focus:text-accent-foreground data-[disabled]:pointer-events-none data-[disabled]:opacity-50";

const dropdownMenuItemVariants = cva(itemClasses, {
  variants: {
    variant: {
      default: "",
      destructive: "text-destructive focus:bg-destructive focus:text-destructive-foreground",
    },
  },
  defaultVariants: { variant: "default" },
});

export type DropdownMenuItemProps =
  React.ComponentPropsWithoutRef<typeof DropdownMenuPrimitive.Item> & {
    inset?: boolean;
    variant?: "default" | "destructive";
  };

const DropdownMenuItem = React.forwardRef<
  React.ElementRef<typeof DropdownMenuPrimitive.Item>,
  DropdownMenuItemProps
>(({ className, inset, variant, ...props }, ref) => (
  <DropdownMenuPrimitive.Item
    ref={ref}
    className={cn(
      dropdownMenuItemVariants({ variant }),
      "motion-safe:transition-colors [&>svg]:size-md [&>svg]:shrink-0",
      inset && "pl-xl",
      className
    )}
    {...props}
  />
));
DropdownMenuItem.displayName = DropdownMenuPrimitive.Item.displayName;

export type DropdownMenuSubTriggerProps =
  React.ComponentPropsWithoutRef<typeof DropdownMenuPrimitive.SubTrigger> & {
    inset?: boolean;
  };

const DropdownMenuSubTrigger = React.forwardRef<
  React.ElementRef<typeof DropdownMenuPrimitive.SubTrigger>,
  DropdownMenuSubTriggerProps
>(({ className, inset, children, ...props }, ref) => (
  <DropdownMenuPrimitive.SubTrigger
    ref={ref}
    className={cn(
      itemClasses,
      "data-[state=open]:bg-accent data-[state=open]:text-accent-foreground [&_svg]:pointer-events-none [&_svg]:size-md [&_svg]:shrink-0",
      inset && "pl-xl",
      className
    )}
    {...props}
  >
    <Slottable>{children}</Slottable>
    <ChevronRight className="ml-auto" aria-hidden="true" />
  </DropdownMenuPrimitive.SubTrigger>
));
DropdownMenuSubTrigger.displayName = DropdownMenuPrimitive.SubTrigger.displayName;

export type DropdownMenuCheckboxItemProps =
  React.ComponentPropsWithoutRef<typeof DropdownMenuPrimitive.CheckboxItem>;

const DropdownMenuCheckboxItem = React.forwardRef<
  React.ElementRef<typeof DropdownMenuPrimitive.CheckboxItem>,
  DropdownMenuCheckboxItemProps
>(({ className, children, ...props }, ref) => (
  <DropdownMenuPrimitive.CheckboxItem
    ref={ref}
    className={cn(itemClasses, "pl-xl", className)}
    {...props}
  >
    <span className="absolute left-xs flex size-md items-center justify-center" aria-hidden="true">
      <DropdownMenuPrimitive.ItemIndicator className="grid size-md place-items-center rounded-sm bg-primary text-primary-foreground">
        <Check className="size-sm" />
      </DropdownMenuPrimitive.ItemIndicator>
    </span>
    <Slottable>{children}</Slottable>
  </DropdownMenuPrimitive.CheckboxItem>
));
DropdownMenuCheckboxItem.displayName = DropdownMenuPrimitive.CheckboxItem.displayName;

export type DropdownMenuRadioItemProps =
  React.ComponentPropsWithoutRef<typeof DropdownMenuPrimitive.RadioItem>;

const DropdownMenuRadioItem = React.forwardRef<
  React.ElementRef<typeof DropdownMenuPrimitive.RadioItem>,
  DropdownMenuRadioItemProps
>(({ className, children, ...props }, ref) => (
  <DropdownMenuPrimitive.RadioItem
    ref={ref}
    className={cn(itemClasses, "pl-xl", className)}
    {...props}
  >
    <span className="absolute left-xs flex size-md items-center justify-center" aria-hidden="true">
      <DropdownMenuPrimitive.ItemIndicator className="grid size-md place-items-center rounded-full bg-primary text-primary-foreground">
        <Circle className="size-xs fill-current" />
      </DropdownMenuPrimitive.ItemIndicator>
    </span>
    <Slottable>{children}</Slottable>
  </DropdownMenuPrimitive.RadioItem>
));
DropdownMenuRadioItem.displayName = DropdownMenuPrimitive.RadioItem.displayName;

export type DropdownMenuGroupProps = React.ComponentPropsWithoutRef<typeof DropdownMenuPrimitive.Group>;

const DropdownMenuGroup = React.forwardRef<
  React.ElementRef<typeof DropdownMenuPrimitive.Group>,
  DropdownMenuGroupProps
>(({ className, ...props }, ref) => (
  <DropdownMenuPrimitive.Group ref={ref} className={cn("comal-ui", className)} {...props} />
));
DropdownMenuGroup.displayName = DropdownMenuPrimitive.Group.displayName;

export type DropdownMenuRadioGroupProps =
  React.ComponentPropsWithoutRef<typeof DropdownMenuPrimitive.RadioGroup>;

const DropdownMenuRadioGroup = React.forwardRef<
  React.ElementRef<typeof DropdownMenuPrimitive.RadioGroup>,
  DropdownMenuRadioGroupProps
>(({ className, ...props }, ref) => (
  <DropdownMenuPrimitive.RadioGroup ref={ref} className={cn("comal-ui", className)} {...props} />
));
DropdownMenuRadioGroup.displayName = DropdownMenuPrimitive.RadioGroup.displayName;

export type DropdownMenuLabelProps =
  React.ComponentPropsWithoutRef<typeof DropdownMenuPrimitive.Label> & {
    inset?: boolean;
  };

const DropdownMenuLabel = React.forwardRef<
  React.ElementRef<typeof DropdownMenuPrimitive.Label>,
  DropdownMenuLabelProps
>(({ className, inset, ...props }, ref) => (
  <DropdownMenuPrimitive.Label
    ref={ref}
    className={cn("comal-ui px-xs py-xs text-label", inset && "pl-xl", className)}
    {...props}
  />
));
DropdownMenuLabel.displayName = DropdownMenuPrimitive.Label.displayName;

export type DropdownMenuSeparatorProps =
  React.ComponentPropsWithoutRef<typeof DropdownMenuPrimitive.Separator>;

const DropdownMenuSeparator = React.forwardRef<
  React.ElementRef<typeof DropdownMenuPrimitive.Separator>,
  DropdownMenuSeparatorProps
>(({ className, ...props }, ref) => (
  <DropdownMenuPrimitive.Separator
    ref={ref}
    className={cn("comal-ui -mx-2xs my-2xs h-px bg-muted", className)}
    {...props}
  />
));
DropdownMenuSeparator.displayName = DropdownMenuPrimitive.Separator.displayName;

export type DropdownMenuShortcutProps = React.HTMLAttributes<HTMLSpanElement>;

const DropdownMenuShortcut = React.forwardRef<HTMLSpanElement, DropdownMenuShortcutProps>(
  ({ className, ...props }, ref) => (
    <span ref={ref} className={cn("comal-ui ml-auto text-caption text-muted", className)} {...props} />
  )
);
DropdownMenuShortcut.displayName = "DropdownMenuShortcut";

export {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuCheckboxItem,
  DropdownMenuRadioItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuShortcut,
  DropdownMenuGroup,
  DropdownMenuPortal,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuRadioGroup,
  dropdownMenuItemVariants,
};
