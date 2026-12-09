"use client";

import * as React from "react";
import { cva } from "class-variance-authority";

import { cn } from "../../lib/utils";

export type IndexRailProps = {
  "aria-label": string;
} & React.HTMLAttributes<HTMLElement>;

export type IndexRailItemProps = {
  href: string;
  label?: string;
  disabled?: boolean;
  active?: boolean;
  children: React.ReactNode;
} & Omit<React.AnchorHTMLAttributes<HTMLAnchorElement>, "href">;

function linkAtPointer({ currentTarget, clientX, clientY }: React.PointerEvent<HTMLElement>) {
  const item = currentTarget.ownerDocument.elementFromPoint(clientX, clientY)?.closest("li");
  if (item?.parentElement?.parentElement !== currentTarget) return null;
  return item.querySelector<HTMLAnchorElement>(":scope > a[href]");
}

const IndexRail = React.forwardRef<HTMLElement, IndexRailProps>(
  ({
    className, children, onPointerDown, onPointerMove, onPointerUp, onPointerCancel,
    onLostPointerCapture, ...props
  }, ref) => {
    const scrub = React.useRef<{ pointerId: number; lastLink: HTMLAnchorElement | null } | null>(null);

    function endScrub({ currentTarget, pointerId }: React.PointerEvent<HTMLElement>) {
      if (scrub.current?.pointerId !== pointerId) return;
      scrub.current = null;
      if (currentTarget.hasPointerCapture(pointerId)) currentTarget.releasePointerCapture(pointerId);
    }

    return (
      <nav
        {...props}
        ref={ref}
        className={cn("comal-ui flex w-xl flex-col items-stretch touch-none", className)}
        onPointerDown={(event) => {
          onPointerDown?.(event);
          if (event.defaultPrevented || scrub.current || !event.isPrimary || event.button !== 0) return;
          if (event.pointerType === "mouse" && (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey)) return;

          const link = linkAtPointer(event);
          event.currentTarget.setPointerCapture(event.pointerId);
          scrub.current = { pointerId: event.pointerId, lastLink: link };
          // Suppress native link dragging while the rail owns the pointer.
          event.preventDefault();
          if (event.pointerType === "mouse") link?.focus({ preventScroll: true });
          link?.click();
        }}
        onPointerMove={(event) => {
          onPointerMove?.(event);
          const current = scrub.current;
          if (event.defaultPrevented || !current || current.pointerId !== event.pointerId) return;
          if (!event.currentTarget.hasPointerCapture(event.pointerId)) return;

          const link = linkAtPointer(event);
          if (!link || link === current.lastLink) return;
          current.lastLink = link;
          link.click();
        }}
        onPointerUp={(event) => {
          onPointerUp?.(event);
          endScrub(event);
        }}
        onPointerCancel={(event) => {
          onPointerCancel?.(event);
          endScrub(event);
        }}
        onLostPointerCapture={(event) => {
          onLostPointerCapture?.(event);
          if (scrub.current?.pointerId === event.pointerId) scrub.current = null;
        }}
      >
        <ol className="comal-ui flex flex-1 list-none flex-col p-0">{children}</ol>
      </nav>
    );
  }
);
IndexRail.displayName = "IndexRail";

export const indexRailItemVariants = cva("comal-ui text-caption", {
  variants: {
    state: {
      default: "",
      active: "text-primary font-semibold",
      disabled: "text-muted-foreground",
    },
  },
  defaultVariants: { state: "default" },
});

const IndexRailItem = React.forwardRef<HTMLElement, IndexRailItemProps>(
  ({ href, label, disabled, active, children, className, tabIndex, ...props }, ref) => (
    <li className="comal-ui flex flex-1 items-center justify-center">
      {disabled ? (
        <span
          {...props}
          ref={ref}
          className={cn(indexRailItemVariants({ state: "disabled" }), className)}
        >
          {children}
        </span>
      ) : (
        <a
          {...props}
          ref={ref as React.Ref<HTMLAnchorElement>}
          href={href}
          tabIndex={tabIndex}
          aria-label={label ?? props["aria-label"]}
          aria-current={active ? "location" : props["aria-current"]}
          className={cn(indexRailItemVariants({ state: active ? "active" : "default" }), className)}
        >
          {children}
        </a>
      )}
    </li>
  )
);
IndexRailItem.displayName = "IndexRailItem";

export { IndexRail, IndexRailItem };
