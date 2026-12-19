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

function linkAtPointer(list: HTMLOListElement, clientY: number) {
  const { left, width, top, bottom } = list.getBoundingClientRect();
  const y = Math.min(Math.max(clientY, top + 1), bottom - 1);
  const item = list.ownerDocument.elementFromPoint(left + width / 2, y)?.closest("li");
  if (item?.parentElement !== list) return null;
  return item.querySelector<HTMLAnchorElement>(":scope > a[href]");
}

const IndexRail = React.forwardRef<HTMLElement, IndexRailProps>(
  ({
    className, children, onPointerDown, onPointerMove, onPointerUp, onPointerCancel,
    onLostPointerCapture, onClickCapture, ...props
  }, ref) => {
    const listRef = React.useRef<HTMLOListElement>(null);
    const scrub = React.useRef<{ pointerId: number; lastLink: HTMLAnchorElement | null } | null>(null);
    const tapLink = React.useRef<HTMLAnchorElement | null>(null);

    function endScrub({ currentTarget, pointerId }: React.PointerEvent<HTMLElement>) {
      if (scrub.current?.pointerId !== pointerId) return;
      scrub.current = null;
      if (currentTarget.hasPointerCapture(pointerId)) currentTarget.releasePointerCapture(pointerId);
    }

    return (
      <nav
        {...props}
        ref={ref}
        className={cn("comal-ui flex w-xl flex-col items-stretch self-start touch-none", className)}
        onPointerDown={(event) => {
          if (event.isPrimary && !scrub.current) tapLink.current = null;
          onPointerDown?.(event);
          if (event.defaultPrevented || scrub.current || !event.isPrimary || event.button !== 0) return;
          if (event.pointerType === "mouse" && (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey)) return;
          const list = listRef.current;
          if (!list) return;

          const link = linkAtPointer(list, event.clientY);
          event.currentTarget.setPointerCapture(event.pointerId);
          scrub.current = { pointerId: event.pointerId, lastLink: link };
          tapLink.current = link;
          event.preventDefault();
          if (event.pointerType === "mouse") link?.focus({ preventScroll: true });
          link?.click();
        }}
        onPointerMove={(event) => {
          onPointerMove?.(event);
          const current = scrub.current;
          const list = listRef.current;
          if (event.defaultPrevented || !list || current?.pointerId !== event.pointerId) return;
          if (!event.currentTarget.hasPointerCapture(event.pointerId)) return;

          const link = linkAtPointer(list, event.clientY);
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
          if (scrub.current?.pointerId === event.pointerId) tapLink.current = null;
          endScrub(event);
        }}
        onLostPointerCapture={(event) => {
          onLostPointerCapture?.(event);
          if (scrub.current?.pointerId === event.pointerId) scrub.current = null;
        }}
        onClickCapture={(event) => {
          // Link.click() and keyboard activation have no pointer click count.
          if (event.detail !== 0) {
            const link = tapLink.current;
            tapLink.current = null;
            if (event.target instanceof Node && link?.contains(event.target)) {
              event.preventDefault();
              event.stopPropagation();
              return;
            }
          }
          onClickCapture?.(event);
        }}
      >
        <ol ref={listRef} className="comal-ui flex list-none flex-col p-0">{children}</ol>
      </nav>
    );
  }
);
IndexRail.displayName = "IndexRail";

export const indexRailItemVariants = cva("comal-ui inline-flex min-h-md min-w-md items-center justify-center rounded-sm px-3xs text-caption leading-none no-underline", {
  variants: {
    state: {
      default: "font-medium text-foreground hover:bg-accent hover:text-accent-foreground",
      active: "bg-primary font-semibold text-primary-foreground",
      disabled: "text-muted-foreground",
    },
  },
  defaultVariants: { state: "default" },
});

const IndexRailItem = React.forwardRef<HTMLElement, IndexRailItemProps>(
  ({ href, label, disabled, active, children, className, tabIndex, ...props }, ref) => (
    <li className="comal-ui flex items-center justify-center py-3xs">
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
