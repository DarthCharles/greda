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
  /** Overrides the mark the rail tracks while scrolling. Set it on every item. */
  active?: boolean;
  children: React.ReactNode;
} & Omit<React.AnchorHTMLAttributes<HTMLAnchorElement>, "href">;

const IndexRailContext = React.createContext<{
  activeHref: string | null;
  controlledItems: { current: number };
}>({ activeHref: null, controlledItems: { current: 0 } });

function linkTarget(link: HTMLAnchorElement) {
  const href = link.getAttribute("href") ?? "";
  if (!href.startsWith("#") || href.length === 1) return null;
  try {
    return link.ownerDocument.getElementById(decodeURIComponent(href.slice(1)));
  } catch {
    return null;
  }
}

function scrollContainer(element: HTMLElement) {
  const { body, documentElement } = element.ownerDocument;
  for (let parent = element.parentElement; parent && parent !== body; parent = parent.parentElement) {
    if (parent.scrollHeight > parent.clientHeight && /auto|scroll/.test(getComputedStyle(parent).overflowY)) {
      return parent;
    }
  }
  return documentElement;
}

/** Returns the last link whose section has reached the top of its scroll area. */
function linkInView(list: HTMLOListElement) {
  const root = list.ownerDocument.documentElement;
  let current: HTMLAnchorElement | null = null;
  for (const link of list.querySelectorAll<HTMLAnchorElement>(":scope > li > a[href]")) {
    const target = linkTarget(link);
    if (!target) continue;
    const container = scrollContainer(target);
    const top = container === root ? 0 : container.getBoundingClientRect().top;
    const inset = (parseFloat(getComputedStyle(container).scrollPaddingTop) || 0)
      + (parseFloat(getComputedStyle(target).scrollMarginTop) || 0);
    // Short final sections cannot reach the top, so the end of the scroll area selects the last one.
    const atEnd = container.scrollTop > 0
      && container.scrollTop + container.clientHeight >= container.scrollHeight - 1;
    if (!current || atEnd || target.getBoundingClientRect().top <= top + inset + 1) current = link;
  }
  return current;
}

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
    onLostPointerCapture, onClickCapture, onClick, ...props
  }, ref) => {
    const listRef = React.useRef<HTMLOListElement>(null);
    const scrub = React.useRef<{ pointerId: number; lastLink: HTMLAnchorElement | null } | null>(null);
    const tapLink = React.useRef<HTMLAnchorElement | null>(null);
    const navRef = React.useRef<HTMLElement | null>(null);
    const controlledItems = React.useRef(0);
    // Keeps the chosen mark active until the reader scrolls, even if its section cannot reach the top.
    const jumped = React.useRef(false);
    const [activeHref, setActiveHref] = React.useState<string | null>(null);
    const context = React.useMemo(() => ({ activeHref, controlledItems }), [activeHref]);

    const setNavRef = React.useCallback((node: HTMLElement | null) => {
      navRef.current = node;
      if (typeof ref === "function") ref(node);
      else if (ref) ref.current = node;
    }, [ref]);

    const updateActive = React.useCallback(() => {
      if (!listRef.current || controlledItems.current > 0) setActiveHref(null);
      else if (!jumped.current) setActiveHref(linkInView(listRef.current)?.getAttribute("href") ?? null);
    }, []);

    React.useEffect(updateActive);

    React.useEffect(() => {
      const root = navRef.current?.ownerDocument;
      const view = root?.defaultView;
      if (!root || !view) return;

      function releaseJump(event: Event) {
        const inRail = event.target instanceof Node && navRef.current?.contains(event.target);
        if (event.type === "wheel" || !inRail) jumped.current = false;
      }

      const options = { capture: true, passive: true };
      const intents = ["wheel", "touchmove", "pointerdown", "keydown"];
      intents.forEach((type) => root.addEventListener(type, releaseJump, options));
      // Scroll events do not bubble; capture them from any scroll area.
      root.addEventListener("scroll", updateActive, options);
      view.addEventListener("resize", updateActive);
      return () => {
        intents.forEach((type) => root.removeEventListener(type, releaseJump, options));
        root.removeEventListener("scroll", updateActive, options);
        view.removeEventListener("resize", updateActive);
      };
    }, [updateActive]);

    function endScrub({ currentTarget, pointerId }: React.PointerEvent<HTMLElement>) {
      if (scrub.current?.pointerId !== pointerId) return;
      scrub.current = null;
      if (currentTarget.hasPointerCapture(pointerId)) currentTarget.releasePointerCapture(pointerId);
    }

    return (
      <nav
        {...props}
        ref={setNavRef}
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
        onClick={(event) => {
          onClick?.(event);
          if (event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
          const link = event.target instanceof Element
            ? event.target.closest<HTMLAnchorElement>("a[href]")
            : null;
          if (!link || (link.target && link.target !== "_self")) return;
          const target = linkTarget(link);
          if (!target) return;

          jumped.current = true;
          if (controlledItems.current === 0) setActiveHref(link.getAttribute("href"));
          // Keyboard activation follows the link so the next Tab continues from the section.
          if (!scrub.current) return;
          event.preventDefault();
          target.scrollIntoView();
        }}
      >
        <IndexRailContext.Provider value={context}>
          <ol ref={listRef} className="comal-ui flex list-none flex-col p-0">{children}</ol>
        </IndexRailContext.Provider>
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
  ({ href, label, disabled, active, children, className, tabIndex, ...props }, ref) => {
    const { activeHref, controlledItems } = React.useContext(IndexRailContext);
    const isControlled = active !== undefined;
    const isActive = active ?? href === activeHref;

    React.useEffect(() => {
      if (!isControlled) return;
      controlledItems.current += 1;
      return () => { controlledItems.current -= 1; };
    }, [controlledItems, isControlled]);

    return (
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
            aria-current={isActive ? "location" : props["aria-current"]}
            className={cn(indexRailItemVariants({ state: isActive ? "active" : "default" }), className)}
          >
            {children}
          </a>
        )}
      </li>
    );
  }
);
IndexRailItem.displayName = "IndexRailItem";

export { IndexRail, IndexRailItem };
