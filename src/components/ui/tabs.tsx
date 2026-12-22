// Adapted from shadcn/ui (New York). See upstream/shadcn-ui for source and MIT license.
"use client";

import * as React from "react";
import * as TabsPrimitive from "@radix-ui/react-tabs";

import { cn } from "../../lib/utils";

export type TabsProps = React.ComponentPropsWithoutRef<typeof TabsPrimitive.Root> & {
  /** Keep sibling panels mounted and reserve space for the tallest one. */
  stableHeight?: boolean;
};

const StableTabsContext = React.createContext<string | null>(null);

const Tabs = React.forwardRef<React.ElementRef<typeof TabsPrimitive.Root>, TabsProps>(
  ({ stableHeight = false, className, value, defaultValue, onValueChange, ...props }, ref) => {
    const [uncontrolledValue, setUncontrolledValue] = React.useState(defaultValue ?? "");

    return (
      <StableTabsContext.Provider value={stableHeight ? value ?? uncontrolledValue : null}>
        <TabsPrimitive.Root
          {...props}
          ref={ref}
          className={stableHeight ? cn("grid grid-cols-1", className) : className}
          value={value}
          defaultValue={defaultValue}
          onValueChange={(next) => {
            if (value === undefined) setUncontrolledValue(next);
            onValueChange?.(next);
          }}
        />
      </StableTabsContext.Provider>
    );
  }
);
Tabs.displayName = TabsPrimitive.Root.displayName;

const TabsList = React.forwardRef<
  React.ElementRef<typeof TabsPrimitive.List>,
  React.ComponentPropsWithoutRef<typeof TabsPrimitive.List>
>(({ className, ...props }, ref) => {
  const stableHeight = React.useContext(StableTabsContext) !== null;
  return (
    <TabsPrimitive.List
      ref={ref}
      className={cn(
        "comal-ui",
        "inline-flex min-h-xl items-center justify-center gap-xs rounded-lg bg-muted p-2xs text-muted data-[orientation=vertical]:flex-col data-[orientation=vertical]:items-stretch",
        stableHeight && "col-start-1 row-start-1 justify-self-start",
        className
      )}
      {...props}
    />
  );
});
TabsList.displayName = TabsPrimitive.List.displayName;

const TabsTrigger = React.forwardRef<
  React.ElementRef<typeof TabsPrimitive.Trigger>,
  React.ComponentPropsWithoutRef<typeof TabsPrimitive.Trigger>
>(({ className, ...props }, ref) => (
  <TabsPrimitive.Trigger
    ref={ref}
    className={cn(
      "comal-ui",
      "inline-flex min-h-6 items-center justify-center whitespace-nowrap rounded-md px-sm py-2xs text-sm font-medium ring-offset-[color:hsl(var(--muted))] transition-colors focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 data-[state=active]:bg-primary data-[state=active]:text-primary-foreground data-[state=inactive]:enabled:hover:bg-accent data-[state=inactive]:enabled:hover:text-accent-foreground forced-colors:data-[state=active]:underline",
      className
    )}
    {...props}
  />
));
TabsTrigger.displayName = TabsPrimitive.Trigger.displayName;

const TabsContent = React.forwardRef<
  React.ElementRef<typeof TabsPrimitive.Content>,
  React.ComponentPropsWithoutRef<typeof TabsPrimitive.Content>
>(({ className, value, forceMount, ...props }, ref) => {
  const selectedValue = React.useContext(StableTabsContext);
  const stableHeight = selectedValue !== null;
  const inactive = stableHeight && selectedValue !== value;
  // React 18 forwards inert as an attribute. React 19 supports the boolean prop.
  const inactiveProps = inactive
    ? { inert: React.version.startsWith("18.") ? "" : true, "aria-hidden": true }
    : {};

  return (
    <TabsPrimitive.Content
      ref={ref}
      value={value}
      forceMount={stableHeight ? true : forceMount}
      className={cn(
        "comal-ui",
        "mt-sm ring-offset-background focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2",
        stableHeight && "col-start-1 row-start-2",
        inactive && "invisible opacity-0",
        className
      )}
      {...props}
      {...inactiveProps}
    />
  );
});
TabsContent.displayName = TabsPrimitive.Content.displayName;

export { Tabs, TabsList, TabsTrigger, TabsContent };
