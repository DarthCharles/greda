"use client";

import * as React from "react";
import * as RadioGroupPrimitive from "@radix-ui/react-radio-group";
import { Slot, Slottable } from "@radix-ui/react-slot";
import { cva } from "class-variance-authority";

import { cn } from "../../lib/utils";

export type DateStripBaseProps = {
  locale?: string;
  "aria-label": string;
} & Omit<React.HTMLAttributes<HTMLDivElement>, "defaultValue">;

export type DateStripSelectProps = DateStripBaseProps & { mode?: "select" } & (
  | { value: string; onValueChange: (value: string) => void; defaultValue?: never }
  | { defaultValue: string; onValueChange?: (value: string) => void; value?: never }
);

export type DateStripNavigateProps = DateStripBaseProps & {
  mode: "navigate";
  value?: never;
  defaultValue?: never;
  onValueChange?: never;
};

export type DateStripProps = DateStripSelectProps | DateStripNavigateProps;

export type DateStripItemProps = {
  date: string;
  today?: boolean;
  muted?: boolean;
  marker?: string;
  current?: boolean;
  asChild?: boolean;
  disabled?: boolean;
} & React.HTMLAttributes<HTMLElement>;

const DateStripContext = React.createContext<{ mode: "select" | "navigate"; locale?: string }>({
  mode: "select",
});

const DateStrip = React.forwardRef<HTMLElement, DateStripProps>(
  ({
    mode = "select", locale, className, children, value, defaultValue, onValueChange,
    "aria-label": label, dir, ...props
  }, ref) => {
    const rowClassName = cn(
      "comal-ui grid grid-flow-col auto-cols-fr gap-2xs rounded-lg bg-secondary p-2xs text-secondary-foreground",
      className
    );

    return (
      <DateStripContext.Provider value={{ mode, locale }}>
        {mode === "select" ? (
          <RadioGroupPrimitive.Root
            ref={ref as React.Ref<HTMLDivElement>}
            asChild
            aria-label={label}
            dir={dir === "ltr" || dir === "rtl" ? dir : undefined}
            orientation="horizontal"
            value={value}
            defaultValue={defaultValue}
            onValueChange={onValueChange}
          >
            <div {...props} {...(dir === undefined ? {} : { dir })} className={rowClassName}>
              {children}
            </div>
          </RadioGroupPrimitive.Root>
        ) : (
          <nav {...props} ref={ref} aria-label={label} dir={dir} className={rowClassName}>
            {children}
          </nav>
        )}
      </DateStripContext.Provider>
    );
  }
);
DateStrip.displayName = "DateStrip";

export const dateStripItemVariants = cva(
  "comal-ui flex min-h-2xl flex-col items-center justify-center rounded-md border border-transparent py-2xs ring-offset-[color:hsl(var(--secondary))] focus-visible:outline-hidden focus-visible:ring-1 focus-visible:ring-ring focus-visible:ring-offset-1 disabled:opacity-disabled aria-disabled:opacity-disabled",
  {
    variants: {
      mode: {
        select: "data-[state=checked]:bg-primary data-[state=checked]:text-primary-foreground",
        navigate: "",
      },
      current: { true: "bg-primary text-primary-foreground" },
      today: {
        select: "data-[state=unchecked]:border-action",
        navigate: "border-action",
      },
      muted: {
        select: "data-[state=unchecked]:text-muted-foreground",
        navigate: "text-muted-foreground",
      },
    },
  }
);

const DateStripItem = React.forwardRef<HTMLElement, DateStripItemProps>(
  ({ date, today, muted, marker, current, asChild, disabled, className, children, ...props }, ref) => {
    const { mode, locale } = React.useContext(DateStripContext);
    const [year, month, day] = date.split("-").map(Number);
    const calendarDate = new Date(year, month - 1, day);
    if (year < 100) calendarDate.setFullYear(year, month - 1, day);

    const weekday = new Intl.DateTimeFormat(locale, { weekday: "short" }).format(calendarDate);
    const numeral = new Intl.DateTimeFormat(locale, { day: "numeric" }).format(calendarDate);
    const longDate = new Intl.DateTimeFormat(locale, {
      weekday: "long",
      month: "long",
      day: "numeric",
    }).format(calendarDate);
    const isCurrent = mode === "navigate" && current;
    const cellProps = {
      "data-slot": "date-strip-item",
      ...props,
      className: cn(dateStripItemVariants({
        mode,
        current: isCurrent,
        today: today && !isCurrent ? mode : undefined,
        muted: muted && !isCurrent ? mode : undefined,
      }), className),
      "aria-label": marker ? `${longDate}, ${marker}` : longDate,
      "aria-current": today ? "date" : isCurrent ? "true" : undefined,
    } as const;
    const content = (
      <>
        <span data-slot="date-strip-weekday" className="text-caption font-semibold uppercase tracking-wide" aria-hidden="true">
          {weekday}
        </span>
        <span data-slot="date-strip-day" className="comal-heading text-title font-semibold leading-none" aria-hidden="true">
          {numeral}
        </span>
        {marker && <span data-slot="date-strip-marker" className="size-2xs rounded-full bg-current" aria-hidden="true" />}
      </>
    );

    if (mode === "select") {
      return (
        <RadioGroupPrimitive.Item {...cellProps} ref={ref as React.Ref<HTMLButtonElement>} value={date} disabled={disabled}>
          {content}
        </RadioGroupPrimitive.Item>
      );
    }

    if (asChild) {
      return (
        <Slot
          {...cellProps}
          ref={ref}
          aria-disabled={disabled || props["aria-disabled"]}
          onClickCapture={(event) => {
            if (disabled) {
              event.preventDefault();
              event.stopPropagation();
            }
            props.onClickCapture?.(event);
          }}
        >
          <Slottable>{children}</Slottable>
          {content}
        </Slot>
      );
    }

    return (
      <button {...cellProps} ref={ref as React.Ref<HTMLButtonElement>} type="button" disabled={disabled}>
        {content}
      </button>
    );
  }
);
DateStripItem.displayName = "DateStripItem";

export { DateStrip, DateStripItem };
